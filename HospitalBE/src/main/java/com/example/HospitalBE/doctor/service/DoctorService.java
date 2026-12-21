package com.example.HospitalBE.doctor.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorScheduleResponse;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.mapper.DoctorMapper;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.FileStorageService;
import com.example.HospitalBE.utils.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.HospitalBE.doctor.dto.request.DoctorUpdateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.user.enums.UserStatus;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final FileStorageService fileStorageService;
    private final DoctorMapper doctorMapper;
    private final PasswordEncoder passwordEncoder;
    private final org.springframework.data.redis.core.StringRedisTemplate redisTemplate;
    private final EmailService emailService;
    private final ScheduleAssigmentRepository scheduleRepository;

    @Transactional
    public void createDoctor(DoctorCreateRequest request, UUID scopeDepartmentId) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTED);
        }
        if (doctorRepository.existsByLicenseNumber(request.getLicenseNumber())) {
            throw new AppException(ErrorCode.LICENSE_NUMBER_ALREADY_EXISTED);
        }
        // A department manager can only create doctors inside its own department.
        if (scopeDepartmentId != null) {
            request.setDepartmentId(scopeDepartmentId);
        }
        if (request.getDepartmentId() == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        Role doctorRole = roleRepository.findByRoleName("DOCTOR")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        User user = doctorMapper.toUser(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(Collections.singletonList(doctorRole));

        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }

        user = userRepository.save(user);

        Doctor doctor = doctorMapper.toDoctor(request);
        doctor.setUser(user);
        doctor.setDepartment(department);

        doctorRepository.save(doctor);
    }


    @Transactional(readOnly = true)
    public List<DoctorResponse> getAllDoctors(UUID scopeDepartmentId) {
        List<Doctor> doctors = scopeDepartmentId != null
                ? doctorRepository.findAllByDepartmentIdWithUser(scopeDepartmentId)
                : doctorRepository.findAllWithUserAndDepartment();
        return doctors.stream()
                .map(doctorMapper::toDoctorResponse)
                .collect(Collectors.toList());
    }


    @Transactional(readOnly = true)
    public DoctorResponse getDoctorById(UUID doctorId, UUID scopeDepartmentId) {
        Doctor doctor = loadDoctorInScope(doctorId, scopeDepartmentId);
        return doctorMapper.toDoctorResponse(doctor);
    }

    @Transactional
    public DoctorResponse updateDoctor(UUID doctorId, DoctorUpdateRequest request, UUID scopeDepartmentId) {
        Doctor doctor = loadDoctorInScope(doctorId, scopeDepartmentId);

        if (doctorRepository.existsByLicenseNumberAndUserIdNot(request.getLicenseNumber(), doctorId)) {
            throw new AppException(ErrorCode.LICENSE_NUMBER_ALREADY_EXISTED);
        }

        // A department manager cannot move a doctor to another department.
        UUID targetDepartmentId = scopeDepartmentId != null
                ? scopeDepartmentId
                : request.getDepartmentId();
        if (targetDepartmentId == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }

        Department department = departmentRepository.findById(targetDepartmentId)
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        User user = doctor.getUser();
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setGender(request.getGender());
        user.setAddress(request.getAddress());

        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }
        
        doctor.setSpecialty(request.getSpecialty());
        doctor.setLicenseNumber(request.getLicenseNumber());
        doctor.setExperienceYears(request.getExperienceYears());
        doctor.setMonthlyTargetHours(request.getMonthlyTargetHours());
        doctor.setDepartment(department);

        doctorRepository.save(doctor);
        return doctorMapper.toDoctorResponse(doctor);
    }

    @Transactional
    public void deleteDoctor(UUID doctorId, UUID scopeDepartmentId) {
        Doctor doctor = loadDoctorInScope(doctorId, scopeDepartmentId);

        // Soft delete by setting user status to INACTIVE
        User user = doctor.getUser();
        user.setStatus(UserStatus.INACTIVE);
        
        doctorRepository.save(doctor);
    }

    @Transactional
    public void activateDoctor(UUID doctorId, UUID scopeDepartmentId) {
        Doctor doctor = loadDoctorInScope(doctorId, scopeDepartmentId);

        User user = doctor.getUser();
        user.setStatus(UserStatus.ACTIVE);

        doctorRepository.save(doctor);
    }

    /**
     * Loads a doctor and, when a department scope is provided (department manager),
     * rejects doctors that belong to another department. A doctor outside the caller's
     * scope is reported as not found so its existence is not disclosed.
     */
    private Doctor loadDoctorInScope(UUID doctorId, UUID scopeDepartmentId) {
        Doctor doctor = doctorRepository.findByIdWithUserAndDepartment(doctorId)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));
        if (scopeDepartmentId == null) {
            return doctor;
        }
        if (doctor.getDepartment() == null
                || !scopeDepartmentId.equals(doctor.getDepartment().getDepartmentId())) {
            throw new AppException(ErrorCode.DOCTOR_NOT_FOUND);
        }
        return doctor;
    }

    @Transactional(rollbackFor = Exception.class)
    public List<String> importDoctorsFromExcel(org.springframework.web.multipart.MultipartFile file, UUID scopeDepartmentId) {
        if (!com.example.HospitalBE.utils.ExcelHelper.hasExcelFormat(file)) {
            return List.of("File must be in Excel format (.xlsx)");
        }

        Department scopedDepartment = null;
        if (scopeDepartmentId != null) {
            scopedDepartment = departmentRepository.findById(scopeDepartmentId)
                    .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        }

        List<com.example.HospitalBE.doctor.dto.request.DoctorImportRequest> requests;
        try {
            requests = com.example.HospitalBE.utils.ExcelHelper.excelToDoctors(file.getInputStream());
        } catch (Exception e) {
            return List.of("Error reading Excel file: " + e.getMessage());
        }

        if (requests.isEmpty()) {
            return List.of("Excel file is empty");
        }
        if (requests.size() > 500) {
            return List.of("Excel file exceeds 500 rows limit");
        }

        List<String> errors = new java.util.ArrayList<>();
        java.util.Set<String> excelEmails = new java.util.HashSet<>();
        java.util.Set<String> excelLicenses = new java.util.HashSet<>();
        java.util.Set<String> excelPhones = new java.util.HashSet<>();

        for (int i = 0; i < requests.size(); i++) {
            int row = i + 2; // +1 for header, +1 for 0-index
            com.example.HospitalBE.doctor.dto.request.DoctorImportRequest req = requests.get(i);

            if (req.getFullName() == null || req.getFullName().trim().isEmpty()) errors.add("Row " + row + ": fullName is missing");
            if (req.getEmail() == null || req.getEmail().trim().isEmpty()) errors.add("Row " + row + ": email is missing");
            if (req.getPhone() == null || req.getPhone().trim().isEmpty()) errors.add("Row " + row + ": phone is missing");
            if (req.getDateOfBirth() == null) errors.add("Row " + row + ": dateOfBirth is missing or invalid");
            if (req.getGender() == null) errors.add("Row " + row + ": gender is missing or invalid (must be MALE/FEMALE)");
            if (req.getAddress() == null || req.getAddress().trim().isEmpty()) errors.add("Row " + row + ": address is missing");
            if (req.getSpecialty() == null || req.getSpecialty().trim().isEmpty()) errors.add("Row " + row + ": specialty is missing");
            if (req.getLicenseNumber() == null || req.getLicenseNumber().trim().isEmpty()) errors.add("Row " + row + ": licenseNumber is missing");
            if (req.getExperienceYears() == null || req.getExperienceYears() < 0) errors.add("Row " + row + ": experienceYears is missing or invalid");
            if (req.getMonthlyTargetHours() == null || req.getMonthlyTargetHours() < 0) errors.add("Row " + row + ": monthlyTargetHours is missing or invalid");
            if (scopedDepartment == null && (req.getDepartmentName() == null || req.getDepartmentName().trim().isEmpty())) errors.add("Row " + row + ": departmentName is missing");

            if (!excelEmails.add(req.getEmail())) errors.add("Row " + row + ": Duplicate email in file");
            if (!excelLicenses.add(req.getLicenseNumber())) errors.add("Row " + row + ": Duplicate licenseNumber in file");
            if (req.getPhone() != null && !req.getPhone().trim().isEmpty() && !excelPhones.add(req.getPhone())) errors.add("Row " + row + ": Duplicate phone in file");

            if (userRepository.findByEmail(req.getEmail()).isPresent()) errors.add("Row " + row + ": Email already exists in database");
            if (req.getPhone() != null && !req.getPhone().trim().isEmpty() && userRepository.existsByPhone(req.getPhone())) errors.add("Row " + row + ": Phone already exists in database");
            if (doctorRepository.existsByLicenseNumber(req.getLicenseNumber())) errors.add("Row " + row + ": LicenseNumber already exists in database");

            if (scopedDepartment == null) {
                Department validatedDept = null;
                try {
                    UUID deptId = UUID.fromString(req.getDepartmentName());
                    validatedDept = departmentRepository.findById(deptId).orElse(null);
                } catch (IllegalArgumentException e) {
                    List<Department> deps = departmentRepository.findByDepartmentName(req.getDepartmentName());
                    if (deps.size() == 1) {
                        validatedDept = deps.get(0);
                    } else if (deps.size() > 1) {
                        errors.add("Row " + row + ": Department name is ambiguous (multiple found)");
                        continue;
                    }
                }

                if (validatedDept == null) {
                    errors.add("Row " + row + ": Department not found");
                }
            }
        }

        if (!errors.isEmpty()) {
            return errors;
        }

        Role doctorRole = roleRepository.findByRoleName("DOCTOR")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        List<User> usersToSave = new java.util.ArrayList<>();
        List<Doctor> doctorsToSave = new java.util.ArrayList<>();

        class ImportInfo {
            User user;
            String randomPassword;
            String token;
            public ImportInfo(User user, String randomPassword, String token) {
                this.user = user;
                this.randomPassword = randomPassword;
                this.token = token;
            }
        }
        List<ImportInfo> importInfos = new java.util.ArrayList<>();

        for (com.example.HospitalBE.doctor.dto.request.DoctorImportRequest req : requests) {
            Department department = scopedDepartment;
            if (department == null) {
                try {
                    UUID deptId = UUID.fromString(req.getDepartmentName());
                    department = departmentRepository.findById(deptId).orElse(null);
                } catch (Exception e) {
                    department = departmentRepository.findByDepartmentName(req.getDepartmentName()).get(0);
                }
            }

            User user = new User();
            user.setFullName(req.getFullName());
            user.setEmail(req.getEmail());
            user.setPhone(req.getPhone());
            user.setDateOfBirth(req.getDateOfBirth());
            user.setGender(req.getGender());
            user.setAddress(req.getAddress());
            
            String randomPassword = java.util.UUID.randomUUID().toString().substring(0, 10);
            user.setPassword(passwordEncoder.encode(randomPassword));
            user.setRoles(Collections.singletonList(doctorRole));
            user.setStatus(UserStatus.INACTIVE);

            Doctor doctor = new Doctor();
            doctor.setUser(user);
            doctor.setSpecialty(req.getSpecialty());
            doctor.setLicenseNumber(req.getLicenseNumber());
            doctor.setExperienceYears(req.getExperienceYears());
            doctor.setMonthlyTargetHours(req.getMonthlyTargetHours());
            doctor.setDepartment(department);

            usersToSave.add(user);
            doctorsToSave.add(doctor);
            
            String token = java.util.UUID.randomUUID().toString();
            importInfos.add(new ImportInfo(user, randomPassword, token));
        }

        userRepository.saveAll(usersToSave);
        doctorRepository.saveAll(doctorsToSave);
        
        for (ImportInfo info : importInfos) {
            redisTemplate.opsForValue().set(
                "SETUP_TOKEN:" + info.token,
                info.user.getEmail(),
                30,
                java.util.concurrent.TimeUnit.MINUTES
            );
            try {
                emailService.sendSetupPasswordEmail(info.user.getEmail(), info.randomPassword, info.token);
            } catch (Exception e) {
                System.err.println("Failed to send email to " + info.user.getEmail() + ": " + e.getMessage());
            }
        }

        return Collections.emptyList();
    }

    @Transactional(readOnly = true)
    public List<DoctorScheduleResponse> getScheduleByDoctor(String email, LocalDate from, LocalDate to) {
        // Verify that the doctor exists
        doctorRepository.existsByUser_Email(email)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));

        List<ScheduleAssignment> schedules = scheduleRepository.findByStatusAndDoctor_User_EmailAndWorkDateBetween(AssignmentStatus.PUBLISHED,email, from, to);

        return doctorMapper.toScheduleResponseList(schedules);
    }

}
