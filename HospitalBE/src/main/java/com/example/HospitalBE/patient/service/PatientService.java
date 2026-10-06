package com.example.HospitalBE.patient.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.model.enums.user.Gender;
import com.example.HospitalBE.model.enums.user.PatientStatus;
import com.example.HospitalBE.model.enums.user.UserStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.OcrService;
import com.example.HospitalBE.utils.dto.OcrResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final OcrService ocrService;

    @Transactional
    public Patient registerPatient(String email, MultipartFile idCardImage) {
        if (userRepository.existsByEmail(email)) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTED);
        }

        OcrResponse ocrResponse;
        try {
            ocrResponse = ocrService.scanIdCard(idCardImage);
        } catch (IOException e) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }

        if (ocrResponse == null || !ocrResponse.isSuccess() || ocrResponse.getData() == null) {
            throw new AppException(ErrorCode.INVALID_IMPORT_FILE); // Or create a specific error code
        }

        OcrResponse.OcrData data = ocrResponse.getData();
        
        String citizenId = data.getId() != null ? data.getId().getValue() : null;
        String fullName = data.getName() != null ? data.getName().getValue() : null;
        String address = data.getPlaceOfResidence() != null ? data.getPlaceOfResidence().getValue() : null;
        String sexStr = data.getSex() != null ? data.getSex().getValue() : null;
        String birthStr = data.getBirth() != null ? data.getBirth().getValue() : null;

        // Map Gender
        Gender gender = Gender.OTHER;
        if ("Nam".equalsIgnoreCase(sexStr)) {
            gender = Gender.MALE;
        } else if ("Nữ".equalsIgnoreCase(sexStr) || "Nu".equalsIgnoreCase(sexStr)) {
            gender = Gender.FEMALE;
        }

        // Parse Date of Birth
        LocalDate dateOfBirth = null;
        if (birthStr != null) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
                dateOfBirth = LocalDate.parse(birthStr, formatter);
            } catch (Exception e) {
                // If format fails, leave it null or handle it
            }
        }

        // Get Role PATIENT
        Role patientRole = roleRepository.findByRoleName("PATIENT")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        // Create User
        User user = User.builder()
                .email(email)
                .fullName(fullName)
                .address(address)
                .gender(gender)
                .dateOfBirth(dateOfBirth != null ? dateOfBirth.atStartOfDay() : null)
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .status(UserStatus.INACTIVE) // Assuming they might need to verify email or set password later
                .roles(List.of(patientRole))
                .build();

        user = userRepository.save(user);

        // Create Patient
        Patient patient = Patient.builder()
                .user(user)
                .userId(user.getUserId())
                .citizenId(citizenId)
                .status(PatientStatus.UNVERIFIED)
                .build();

        return patientRepository.save(patient);
    }
}
