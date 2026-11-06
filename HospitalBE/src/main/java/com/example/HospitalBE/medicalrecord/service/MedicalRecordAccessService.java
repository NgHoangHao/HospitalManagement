package com.example.HospitalBE.medicalrecord.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * Resolves the caller of the current request from the JWT and enforces the
 * medical record ownership rules shared by the medical record and test result
 * services. Ownership is always derived from the database, never from the
 * request body.
 */
@Service
@RequiredArgsConstructor
public class MedicalRecordAccessService {

    public static final String ADMIN_AUTHORITY = "ROLE_ADMIN";
    public static final String DOCTOR_AUTHORITY = "ROLE_DOCTOR";
    public static final String PATIENT_AUTHORITY = "ROLE_PATIENT";

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;

    public UUID currentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null) {
            Object principal = authentication.getPrincipal();
            if (principal instanceof Jwt jwt) {
                String userId = jwt.getClaimAsString("userId");
                if (userId != null && !userId.isBlank()) {
                    return UUID.fromString(userId);
                }
                String subject = jwt.getSubject();
                if (subject != null && !subject.isBlank()) {
                    return userRepository.findByEmail(subject)
                            .map(User::getUserId)
                            .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
                }
            }
        }
        throw new AppException(ErrorCode.FORBIDDEN);
    }

    public boolean isAdmin() {
        return hasAuthority(ADMIN_AUTHORITY);
    }

    public boolean isDoctor() {
        return hasAuthority(DOCTOR_AUTHORITY);
    }

    public boolean hasAuthority(String authority) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority::equals);
    }

    @Transactional(readOnly = true)
    public Optional<Doctor> currentDoctor() {
        UUID userId = currentUserId();
        return doctorRepository.findByIdWithUserAndDepartment(userId);
    }

    /**
     * ADMIN sees every record; a doctor sees only the records they are responsible for.
     */
    public void requireReadAccess(MedicalRecord record) {
        if (isAdmin()) {
            return;
        }
        UUID userId = currentUserId();
        Doctor doctor = record.getDoctor();
        if (doctor == null || !userId.equals(doctor.getUserId())) {
            throw new AppException(ErrorCode.RECORD_ACCESS_DENIED);
        }
    }

    /**
     * Update, confirm and cancel are limited to the responsible doctor or an admin.
     */
    public void requireManageAccess(MedicalRecord record) {
        requireReadAccess(record);
    }

    /**
     * Patient read path: the record must belong to the patient bound to the token.
     */
    public void requirePatientAccess(MedicalRecord record) {
        UUID userId = currentUserId();
        if (record.getPatient() == null || !userId.equals(record.getPatient().getUserId())) {
            throw new AppException(ErrorCode.RECORD_ACCESS_DENIED);
        }
    }

    public void requireManageAccess(TestResult testResult) {
        if (testResult.getMedicalRecord() == null) {
            throw new AppException(ErrorCode.TEST_RESULT_NOT_FOUND);
        }
        requireManageAccess(testResult.getMedicalRecord());
    }

    public UUID resolveActorId(UUID requestedDoctorId) {
        UUID currentUserId = currentUserId();
        if (isAdmin() && requestedDoctorId != null) {
            return requestedDoctorId;
        }
        return currentUserId;
    }
}
