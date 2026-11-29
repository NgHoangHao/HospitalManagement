package com.example.HospitalBE.doctor.repository;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DoctorRepository extends JpaRepository<Doctor, UUID> {
    List<Doctor> findByUser_Status(UserStatus userStatus);

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.user u
        JOIN FETCH d.department dep
        WHERE u.status = :status
          AND dep.departmentId = :departmentId
    """)
    List<Doctor> findByUserStatusAndDepartmentId(
            @Param("status") UserStatus status,
            @Param("departmentId") UUID departmentId);

    boolean existsByLicenseNumber(String licenseNumber);

    boolean existsByLicenseNumberAndUserIdNot(String licenseNumber, UUID userId);

    Optional<Object> existsByUser_Email(String userEmail);

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.user
        LEFT JOIN FETCH d.department
        WHERE d.user.email = :email
    """)
    Optional<Doctor> findByUserEmailWithUserAndDepartment(@Param("email") String email);

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.user
        LEFT JOIN FETCH d.department
        ORDER BY d.user.fullName ASC
    """)
    List<Doctor> findAllWithUserAndDepartment();

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.user
        JOIN FETCH d.department dep
        WHERE dep.departmentId = :departmentId
        ORDER BY d.user.fullName ASC
    """)
    List<Doctor> findAllByDepartmentIdWithUser(@Param("departmentId") UUID departmentId);

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.user
        LEFT JOIN FETCH d.department
        WHERE d.userId = :doctorId
    """)
    Optional<Doctor> findByIdWithUserAndDepartment(@Param("doctorId") UUID doctorId);

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.user
        LEFT JOIN FETCH d.department
        WHERE d.userId IN :doctorIds
    """)
    List<Doctor> findAllByIdWithUserAndDepartment(@Param("doctorIds") Collection<UUID> doctorIds);
}
