package com.example.HospitalBE.patient.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.auth.dto.OtpCheckRequest;
import com.example.HospitalBE.auth.service.AuthService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.patient.dto.request.RegisterRequest;
import com.example.HospitalBE.patient.dto.response.InfoResponse;
import com.example.HospitalBE.patient.dto.response.PatientResponse;
import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.PatientStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.patient.dto.request.PatientRegisterRequest;
import com.example.HospitalBE.patient.mapper.PatientMapper;
import com.example.HospitalBE.utils.EmailService;
import com.example.HospitalBE.utils.OcrService;
import com.example.HospitalBE.utils.dto.scanner.OcrResponse;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final OcrService ocrService;
    private final StringRedisTemplate redisTemplate;
    private final PatientMapper patientMapper;
    private final AuthService authService;
    private final AppointmentRepository appointmentRepository;

    private static final String OTP_PREFIX = "OTP:";
    private static final long OTP_EXPIRATION_MINUTES = 5;


    private boolean isUnverifiedPendingPatient(User user) {
        return user != null
                && user.getStatus() == UserStatus.INACTIVE
                && user.getPatient() != null
                && user.getPatient().getStatus() == PatientStatus.UNVERIFIED
                && user.getDoctor() == null
                && user.getCashier() == null
                && user.getDepartmentManager() == null
                && user.getAdmin() == null;
    }

    private void deleteUnverifiedPendingUser(User orphan) {
        if (orphan.getRoles() != null) {
            orphan.getRoles().clear();
        }
        userRepository.delete(orphan);
        userRepository.flush();
    }

    @Transactional
    public void registerAfterVerify(PatientRegisterRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElseThrow(()
                -> new AppException(ErrorCode.USER_NOT_FOUND));
        if (request.getCitizenId() != null && !request.getCitizenId().isBlank()) {
            patientRepository.findByCitizenId(request.getCitizenId())
                    .filter(existing -> !existing.getUserId().equals(user.getUserId()))
                    .ifPresent(existing -> {
                        throw new AppException(ErrorCode.CITIZEN_ID_ALREADY_EXISTED);
                    });
        }
        patientMapper.updateUserInfo(user, request.getFullName(), request.getAddress(), request.getGender(), request.getDateOfBirth());
        if (user.getPatient() != null) {
            user.getPatient().setCitizenId(request.getCitizenId());
        }
    }

    @Transactional
    @CacheEvict(cacheNames = "patientList", allEntries = true)
    public void register(RegisterRequest request) throws MessagingException {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH);
        }
        User existingByEmail = userRepository.findByEmail(request.getEmail()).orElse(null);
        User existingByPhone = userRepository.findByPhone(request.getPhone()).orElse(null);

        if (existingByEmail != null && !isUnverifiedPendingPatient(existingByEmail)) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTED);
        }
        if (existingByPhone != null
                && (existingByEmail == null || !existingByPhone.getUserId().equals(existingByEmail.getUserId()))) {
            if (!isUnverifiedPendingPatient(existingByPhone)) {
                throw new AppException(ErrorCode.PHONE_ALREADY_EXISTED);
            }
            deleteUnverifiedPendingUser(existingByPhone);
        }

        if (existingByEmail != null) {
            existingByEmail.setPhone(request.getPhone());
            existingByEmail.setPassword(passwordEncoder.encode(request.getPassword()));
            userRepository.save(existingByEmail);
            authService.issueOtp(request.getEmail(), "REGISTER");
            return;
        }

        Role patientRole = roleRepository.findByRoleName("PATIENT")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        User user = patientMapper.toUser(request);
        user.setRoles(List.of(patientRole));
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        Patient patient = Patient.builder()
                .user(user)
                .status(PatientStatus.UNVERIFIED)
                .build();
        patientRepository.save(patient);
        authService.issueOtp(request.getEmail(), "REGISTER");
    }

    @Transactional
    public void verifyRegisterOTP(OtpCheckRequest request){
        String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + request.getEmail());
        if (savedOtp == null || !savedOtp.equals(request.getOtp())) {
            throw new AppException(ErrorCode.OTP_IS_WRONGOREXPIRED);
        }
        redisTemplate.delete(OTP_PREFIX + request.getEmail());
        User user = userRepository.findByEmail(request.getEmail()).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        if (user.getPatient() != null) {
            user.getPatient().setStatus(PatientStatus.VERIFIED);
            user.setStatus(UserStatus.ACTIVE);
        }
    }


    public InfoResponse verifyCitizenImage(MultipartFile idCardImage){
        OcrResponse ocrResponse;
        try {
            ocrResponse = ocrService.scanIdCard(idCardImage);
        } catch (IOException e) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
        if (ocrResponse == null || !ocrResponse.isSuccess() || ocrResponse.getData() == null) {
            throw new AppException(ErrorCode.INVALID_IMPORT_FILE);
        }
        OcrResponse.OcrData data = ocrResponse.getData();
        String citizenId = data.getId() != null ? data.getId().getValue() : null;
        String fullName = data.getName() != null ? data.getName().getValue() : null;
        String address = data.getPlaceOfResidence() != null ? data.getPlaceOfResidence().getValue() : null;
        String sexStr = data.getSex() != null ? data.getSex().getValue() : null;
        String birthStr = data.getBirth() != null ? data.getBirth().getValue() : null;
        Gender gender = Gender.OTHER;
        if ("Nam".equalsIgnoreCase(sexStr)) {
            gender = Gender.MALE;
        } else if ("Nữ".equalsIgnoreCase(sexStr) || "Nu".equalsIgnoreCase(sexStr)) {
            gender = Gender.FEMALE;
        }
        LocalDate dateOfBirth = null;
        if (birthStr != null) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
                dateOfBirth = LocalDate.parse(birthStr, formatter);
            } catch (Exception e) {
            }
        }
        return patientMapper.toInfoResponse(citizenId,fullName, address, gender, dateOfBirth);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            cacheNames = "patientList",
            keyGenerator = "patientCacheKeyGenerator"
    )
    public PageResponse<PatientResponse> getListPatient(PageRequest request) {
        Map<String, String> filters = request.getFilters() != null
                ? request.getFilters() : Collections.emptyMap();
        String keyword = isBlank(request.getSearch()) ? null : request.getSearch().trim();
        String genderStr = filters.get("gender");
        String statusStr = filters.get("status");
        LocalDate maxDob = null;
        LocalDate minDob = null;
        String age = filters.get("age");
        if (!isBlank(age)) {
            String[] parts = age.trim().split("-");
            int minAge = Integer.parseInt(parts[0].trim());
            int maxAge = parts.length > 1 ? Integer.parseInt(parts[1].trim()) : minAge;
            LocalDate today = LocalDate.now();
            maxDob = today.minusYears(minAge);
            minDob = today.minusYears(maxAge + 1L);
        }
        Sort.Direction direction = "ASC".equals(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "u.created_at"));
        Page<Patient> page = patientRepository.findAllWithFilter(
                keyword, genderStr, statusStr, maxDob, minDob, pageable);
        List<Patient> patients = page.getContent();
        Map<UUID, Appointment> latestByPatient = Collections.emptyMap();
        if (!patients.isEmpty()) {
            List<UUID> ids = patients.stream().map(Patient::getUserId).toList();
            latestByPatient = appointmentRepository.findLatestByPatientIds(ids).stream()
                    .collect(Collectors.toMap(
                            a -> a.getPatient().getUserId(),
                            Function.identity(),
                            (a1, a2) -> a1.getCreatedAt().isAfter(a2.getCreatedAt()) ? a1 : a2));
        }

        return PageResponse.from(page, patientMapper.toResponseList(patients, latestByPatient),
                patientRepository.count());
    }

    public PageResponse<PatientResponse> getListPatientByDoctor(PageRequest request,UUID doctorId) {
        Map<String, String> filters = request.getFilters() != null
                ? request.getFilters() : Collections.emptyMap();
        String keyword = isBlank(request.getSearch()) ? null : request.getSearch().trim();
        String genderStr = filters.get("gender");
        LocalDate maxDob = null;
        LocalDate minDob = null;
        String age = filters.get("age");
        if (!isBlank(age)) {
            String[] parts = age.trim().split("-");
            int minAge = Integer.parseInt(parts[0].trim());
            int maxAge = parts.length > 1 ? Integer.parseInt(parts[1].trim()) : minAge;
            LocalDate today = LocalDate.now();
            maxDob = today.minusYears(minAge);
            minDob = today.minusYears(maxAge + 1L);
        }
        Sort.Direction direction = "ASC".equals(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "u.created_at"));
        Page<Patient> page = patientRepository.findAllWithFilter(
                keyword, genderStr, maxDob, minDob , doctorId, pageable);
        List<Patient> patients = page.getContent();
        Map<UUID, Appointment> latestByPatient = Collections.emptyMap();
        if (!patients.isEmpty()) {
            List<UUID> ids = patients.stream().map(Patient::getUserId).toList();
            latestByPatient = appointmentRepository.findLatestByPatientIds(ids).stream()
                    .collect(Collectors.toMap(
                            a -> a.getPatient().getUserId(),
                            Function.identity(),
                            (a1, a2) -> a1.getCreatedAt().isAfter(a2.getCreatedAt()) ? a1 : a2));
        }

        return PageResponse.from(page, patientMapper.toResponseList(patients, latestByPatient),
                patientRepository.count());
    }


    @Transactional(readOnly = true)
    public PatientResponse getPatientById(UUID id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        Appointment latest = appointmentRepository.findLatestByPatientIds(List.of(id))
                .stream().findFirst().orElse(null);
        return patientMapper.toResponse(patient, latest);
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

}
