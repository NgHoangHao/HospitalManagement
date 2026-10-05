package com.example.HospitalBE.doctor.repository;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.model.enums.user.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DoctorRepository extends JpaRepository<Doctor, UUID> {
    List<Doctor> findByUser_Status(UserStatus userStatus);

    boolean existsByLicenseNumber(String licenseNumber);

    boolean existsByLicenseNumberAndUserIdNot(String licenseNumber, UUID userId);

    Optional<Object> existsByUser_Email(String userEmail);
}
