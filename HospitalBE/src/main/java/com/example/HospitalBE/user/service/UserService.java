package com.example.HospitalBE.user.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.user.dto.response.GetMeResponse;
import com.example.HospitalBE.user.dto.response.UserListItemResponse;
import com.example.HospitalBE.user.dto.response.UserSummaryResponse;
import com.example.HospitalBE.user.dto.resquest.UpdateProfileRequest;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.user.mapper.UserMapper;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.FileStorageService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final FileStorageService fileStorageService;

    public GetMeResponse getMe(String email) {
        User user = userRepository.findByEmailWithRoles(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        String role = user.getRoles().stream()
                .map(r -> r.getRoleName().toUpperCase())
                .findFirst()
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        return switch (role) {
            case "PATIENT"           -> userMapper.toPatientResponse(user, user.getPatient());
            case "DOCTOR"            -> userMapper.toDoctorResponse(user, user.getDoctor());
            case "CASHIER"           -> userMapper.toCashierResponse(user, user.getCashier());
            case "ADMIN"             -> userMapper.toAdminResponse(user);
            case "DEPARTMENT_MANAGER" -> userMapper.toDepartmentManagerResponse(user, user.getDepartmentManager());
            default -> throw new AppException(ErrorCode.ROLE_NOT_FOUND);
        };
    }

    @Transactional(readOnly = true)
    public PageResponse<UserListItemResponse> getUsersPage(PageRequest request) {
        PageRequest req = request != null ? request : new PageRequest();
        Sort.Direction direction = "ASC".equalsIgnoreCase(req.getSortDirection())
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                req.getPage(),
                req.getSize(),
                Sort.by(direction, "createdAt").and(Sort.by(Sort.Direction.ASC, "userId"))
        );

        Specification<User> spec = buildUserSpecification(req);
        Page<User> page = userRepository.findAll(spec, pageable);
        if (page.isEmpty()) {
            return PageResponse.from(page, List.of());
        }

        List<UUID> ids = page.getContent().stream()
                .map(User::getUserId)
                .toList();
        Map<UUID, User> detailedById = userRepository.findAllByUserIdInWithDetails(ids).stream()
                .collect(Collectors.toMap(User::getUserId, Function.identity(), (a, b) -> a));

        List<UserListItemResponse> items = ids.stream()
                .map(detailedById::get)
                .filter(u -> u != null)
                .map(this::toListItemResponse)
                .toList();

        return PageResponse.from(page, items);
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getUserSummary() {
        long total = userRepository.count();
        long active = userRepository.countByStatus(UserStatus.ACTIVE);
        long inactive = Math.max(0, total - active);
        Map<String, Long> byRole = new LinkedHashMap<>();
        for (Object[] row : userRepository.countUsersByRole()) {
            if (row[0] != null && row[1] instanceof Number count) {
                byRole.put(String.valueOf(row[0]).toUpperCase(Locale.ROOT), count.longValue());
            }
        }
        return UserSummaryResponse.builder()
                .total(total)
                .active(active)
                .inactive(inactive)
                .byRole(byRole)
                .build();
    }

    private Specification<User> buildUserSpecification(PageRequest req) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            String search = req.getSearch();
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern),
                        cb.like(cb.lower(root.get("phone")), pattern)
                ));
            }

            Map<String, String> filter = req.getFilter();
            if (filter != null) {
                String roleFilter = filter.get("role");
                if (roleFilter != null && !roleFilter.isBlank() && !"ALL".equalsIgnoreCase(roleFilter.trim())) {
                    String normalizedRole = roleFilter.trim().toUpperCase(Locale.ROOT);
                    Subquery<UUID> roleSubquery = query.subquery(UUID.class);
                    var subRoot = roleSubquery.from(User.class);
                    Join<User, Role> rolesJoin = subRoot.join("roles");
                    roleSubquery.select(subRoot.get("userId"))
                            .where(
                                    cb.equal(subRoot.get("userId"), root.get("userId")),
                                    cb.equal(cb.upper(rolesJoin.get("roleName")), normalizedRole)
                            );
                    predicates.add(cb.exists(roleSubquery));
                }

                String statusFilter = filter.get("status");
                if (statusFilter != null && !statusFilter.isBlank() && !"ALL".equalsIgnoreCase(statusFilter.trim())) {
                    try {
                        UserStatus status = UserStatus.valueOf(statusFilter.trim().toUpperCase(Locale.ROOT));
                        predicates.add(cb.equal(root.get("status"), status));
                    } catch (IllegalArgumentException ignored) {
                        // Ignore unrecognized status filter
                    }
                }

                String genderFilter = filter.get("gender");
                if (genderFilter != null && !genderFilter.isBlank() && !"ALL".equalsIgnoreCase(genderFilter.trim())) {
                    try {
                        Gender gender = Gender.valueOf(genderFilter.trim().toUpperCase(Locale.ROOT));
                        predicates.add(cb.equal(root.get("gender"), gender));
                    } catch (IllegalArgumentException ignored) {
                        // Ignore unrecognized gender filter
                    }
                }
            }

            return predicates.isEmpty()
                    ? cb.conjunction()
                    : cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private UserListItemResponse toListItemResponse(User user) {
        List<String> roles = user.getRoles() == null
                ? List.of()
                : user.getRoles().stream()
                .map(r -> r.getRoleName().toUpperCase(Locale.ROOT))
                .distinct()
                .toList();
        String primaryRole = roles.isEmpty() ? null : roles.get(0);

        String departmentName = null;
        String specialty = null;
        String licenseNumber = null;
        Integer experienceYears = null;
        Integer monthlyTargetHours = null;
        String employeeCode = null;
        String citizenId = null;

        if (user.getDoctor() != null) {
            specialty = user.getDoctor().getSpecialty();
            licenseNumber = user.getDoctor().getLicenseNumber();
            experienceYears = user.getDoctor().getExperienceYears();
            monthlyTargetHours = user.getDoctor().getMonthlyTargetHours();
            if (user.getDoctor().getDepartment() != null) {
                departmentName = user.getDoctor().getDepartment().getDepartmentName();
            }
        }
        if (user.getDepartmentManager() != null) {
            employeeCode = user.getDepartmentManager().getEmployeeCode();
            if (departmentName == null && user.getDepartmentManager().getDepartment() != null) {
                departmentName = user.getDepartmentManager().getDepartment().getDepartmentName();
            }
        }
        if (user.getCashier() != null && employeeCode == null) {
            employeeCode = user.getCashier().getEmployeeCode();
        }
        if (user.getPatient() != null) {
            citizenId = user.getPatient().getCitizenId();
        }

        return UserListItemResponse.builder()
                .userId(user.getUserId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .dateOfBirth(user.getDateOfBirth())
                .gender(user.getGender())
                .address(user.getAddress())
                .avatar(user.getAvatar())
                .status(user.getStatus())
                .roles(roles)
                .primaryRole(primaryRole)
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .departmentName(departmentName)
                .specialty(specialty)
                .licenseNumber(licenseNumber)
                .experienceYears(experienceYears)
                .monthlyTargetHours(monthlyTargetHours)
                .employeeCode(employeeCode)
                .citizenId(citizenId)
                .build();
    }

    @CacheEvict(cacheNames = "patientList", allEntries = true)
    public void softDeleteUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        user.setStatus(UserStatus.DELETED);
        userRepository.save(user);
    }

    @Transactional
    @CacheEvict(cacheNames = "patientList", allEntries = true)
    public void deleteUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        userRepository.delete(user);
    }

    @Transactional
    public GetMeResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmailWithRoles(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        userMapper.updateUserFromRequest(request, user);
        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            if (user.getAvatar() != null) {
                fileStorageService.deleteFile(user.getAvatar());
            }
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }
        userRepository.save(user);
        return getMe(email);
    }
}
