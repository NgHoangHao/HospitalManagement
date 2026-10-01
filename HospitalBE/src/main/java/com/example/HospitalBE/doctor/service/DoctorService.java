package com.example.HospitalBE.doctor.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.mapper.DoctorMapper;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.HospitalBE.doctor.dto.request.DoctorUpdateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.model.enums.user.UserStatus;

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

    @Transactional
    public void createDoctor(DoctorCreateRequest request) {
        if (doctorRepository.existsByLicenseNumber(request.getLicenseNumber())) {
            throw new AppException(ErrorCode.LICENSE_NUMBER_ALREADY_EXISTED);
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
    public List<DoctorResponse> getAllDoctors() {
        List<Doctor> doctors = doctorRepository.findAll();
        return doctors.stream()
                .map(doctorMapper::toDoctorResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DoctorResponse getDoctorById(UUID doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));
        return doctorMapper.toDoctorResponse(doctor);
    }

    @Transactional
    public DoctorResponse updateDoctor(UUID doctorId, DoctorUpdateRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));

        if (doctorRepository.existsByLicenseNumberAndUserIdNot(request.getLicenseNumber(), doctorId)) {
            throw new AppException(ErrorCode.LICENSE_NUMBER_ALREADY_EXISTED);
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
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
    public void deleteDoctor(UUID doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));

        // Soft delete by setting user status to INACTIVE
        User user = doctor.getUser();
        user.setStatus(UserStatus.INACTIVE);
        
        doctorRepository.save(doctor);
    }
}
