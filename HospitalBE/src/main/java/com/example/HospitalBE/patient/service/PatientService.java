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
import com.example.HospitalBE.patient.dto.PatientRegisterRequest;
import com.example.HospitalBE.patient.mapper.PatientMapper;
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
    private final PatientMapper patientMapper;

    @Transactional
    public void registerPatient(PatientRegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH);
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTED);
        }

        OcrResponse ocrResponse;
        try {
            ocrResponse = ocrService.scanIdCard(request.getIdCardImage());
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
        Role patientRole = roleRepository.findByRoleName("PATIENT")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        User user = patientMapper.toUser(request);
        patientMapper.updateUserInfo(user, fullName, address, gender, dateOfBirth != null ? dateOfBirth.atStartOfDay() : null, passwordEncoder.encode(request.getPassword()), UserStatus.INACTIVE);
        user.setRoles(List.of(patientRole));
        user = userRepository.save(user);
        Patient patient = Patient.builder()
                .user(user)
                .citizenId(citizenId)
                .status(PatientStatus.UNVERIFIED)
                .build();
         patientRepository.save(patient);
    }
}
