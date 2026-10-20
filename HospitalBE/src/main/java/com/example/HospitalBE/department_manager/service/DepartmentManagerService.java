package com.example.HospitalBE.department_manager.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.department_manager.dto.request.DepartmentManagerCreateRequest;
import com.example.HospitalBE.department_manager.mapper.DepartmentManagerMapper;
import com.example.HospitalBE.department_manager.repository.DepartmentManagerRepository;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.department_manager.dto.response.DepartmentManagerResponse;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.utils.ExcelHelper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DepartmentManagerService {

    private final DepartmentManagerRepository departmentManagerRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final FileStorageService fileStorageService;
    private final DepartmentManagerMapper departmentManagerMapper;
    private final PasswordEncoder passwordEncoder;
    private final DepartmentRepository departmentRepository;

    @Transactional
    public void createDepartmentManager(DepartmentManagerCreateRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTED);
        }
        Role managerRole = roleRepository.findByRoleName("DEPARTMENT_MANAGER")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        User user = departmentManagerMapper.toUser(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(Collections.singletonList(managerRole));
        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }
        user = userRepository.save(user);
        DepartmentManager departmentManager = departmentManagerMapper.toDepartmentManager(request);
        departmentManager.setUser(user);
        departmentManager.setDepartment(department);
        departmentManagerRepository.save(departmentManager);
    }

    @Transactional
    public void importDepartmentManagers(MultipartFile file) {
        List<String> savedFiles = new ArrayList<>();
        try {
            List<DepartmentManagerCreateRequest> requests =
                    ExcelHelper.excelToDepartmentManagers(file.getInputStream());
            Role managerRole = roleRepository.findByRoleName("DEPARTMENT_MANAGER")
                    .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
            List<User> users = departmentManagerMapper.toUserList(requests);
            List<DepartmentManager> managers = departmentManagerMapper.toDepartmentManagerList(requests);
            for (int i = 0; i < users.size(); i++) {
                User user = users.get(i);
                user.setPassword(
                        passwordEncoder.encode(user.getPassword())
                );
                user.setRoles(Collections.singletonList(managerRole));
                String avatarUrl = requests.get(i).getAvatarUrl();
                if (avatarUrl != null && !avatarUrl.isEmpty()) {
                    String savedAvatar =
                            fileStorageService.saveFileFromUrl(avatarUrl);
                    user.setAvatar(savedAvatar);
                    savedFiles.add(savedAvatar);
                }
                User savedUser = userRepository.save(user);
                DepartmentManager manager = managers.get(i);
                
                String departmentName = requests.get(i).getDepartmentName();
                if (departmentName != null && !departmentName.trim().isEmpty()) {
                    List<Department> departments = departmentRepository.findByDepartmentName(departmentName.trim());
                    if (departments.isEmpty()) {
                        throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
                    }
                    manager.setDepartment(departments.get(0));
                }
                manager.setUser(savedUser);
                departmentManagerRepository.save(manager);
            }
        } catch (Exception e) {
            for (String filePath : savedFiles) {
                try {
                    fileStorageService.deleteFile(filePath);
                } catch (Exception deleteEx) {
                    System.err.println("Failed to delete file: " + filePath);
                }
            }
            throw new AppException(ErrorCode.IMPORT_DEPARTMENT_MANAGER_FAILED);
        }
    }

    public PageResponse<DepartmentManagerResponse> getDepartmentManagers(PageRequest pageRequest) {
        String search = (pageRequest.getSearch() != null && !pageRequest.getSearch().trim().isEmpty())
                ? pageRequest.getSearch().trim()
                : null;

        UserStatus userStatus = null;
        String statusStr = pageRequest.getStatus();
        if (statusStr != null && !statusStr.trim().isEmpty()) {
            try {
                userStatus = UserStatus.valueOf(statusStr.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new AppException(ErrorCode.INVALID_STATUS);
            }
        }

        UUID departmentId = null;
        if (pageRequest.getFilter() != null && pageRequest.getFilter().containsKey("departmentId")) {
            String deptIdStr = pageRequest.getFilter().get("departmentId");
            if (deptIdStr != null && !deptIdStr.trim().isEmpty()) {
                try {
                    departmentId = UUID.fromString(deptIdStr.trim());
                } catch (IllegalArgumentException e) {
                    throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
                }
            }
        }

        Sort.Direction direction = "ASC".equalsIgnoreCase(pageRequest.getSortDirection())
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;

        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                pageRequest.getPage(),
                pageRequest.getSize(),
                Sort.by(direction, "user.createdAt")
        );

        Page<DepartmentManager> managerPage =
                departmentManagerRepository.findAllDepartmentManagers(search, userStatus, departmentId, pageable);
        List<DepartmentManagerResponse> responses =
                departmentManagerMapper.toDepartmentManagerResponseList(managerPage.getContent());
        return PageResponse.from(managerPage, responses);
    }
}
