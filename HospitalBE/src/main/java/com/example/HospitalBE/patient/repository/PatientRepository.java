package com.example.HospitalBE.patient.repository;

import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.UUID;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, UUID>,
        JpaSpecificationExecutor<Patient> {
    Optional<Patient> findByCitizenId(String citizenId);

    @Query(value = """
    SELECT p.*
    FROM patients p
    JOIN users u ON p.user_id = u.user_id
    WHERE (
        :keyword IS NULL
        OR u.full_name COLLATE Vietnamese_100_CI_AI
           LIKE CONCAT('%', :keyword, '%') COLLATE Vietnamese_100_CI_AI
    )
    AND (:gender IS NULL OR u.gender = :gender)
    AND (:userStatus IS NULL OR u.status = :userStatus)
    AND (:maxDob IS NULL OR u.date_of_birth <= :maxDob)
    AND (:minDob IS NULL OR u.date_of_birth > :minDob)
    """,
            countQuery = """
    SELECT COUNT(*)
    FROM patients p
    JOIN users u ON p.user_id = u.user_id
    WHERE (
        :keyword IS NULL
        OR u.full_name COLLATE Vietnamese_100_CI_AI
           LIKE CONCAT('%', :keyword, '%') COLLATE Vietnamese_100_CI_AI
    )
    AND (:gender IS NULL OR u.gender = :gender)
    AND (:userStatus IS NULL OR u.status = :userStatus)
    AND (:maxDob IS NULL OR u.date_of_birth <= :maxDob)
    AND (:minDob IS NULL OR u.date_of_birth > :minDob)
    """,
            nativeQuery = true
    )
    Page<Patient> findAllWithFilter(
            @Param("keyword") String keyword,
            @Param("gender") String gender,
            @Param("userStatus") String userStatus,
            @Param("maxDob") LocalDate maxDob,
            @Param("minDob") LocalDate minDob,
            Pageable pageable
    );


    @Query(
            value = """
        SELECT p.*
        FROM patients p
        JOIN users u ON p.user_id = u.user_id
        WHERE (
            :keyword IS NULL
            OR u.full_name COLLATE Vietnamese_100_CI_AI
               LIKE CONCAT('%', :keyword, '%') COLLATE Vietnamese_100_CI_AI
        )
        AND u.status = 'ACTIVE'
        AND (:gender IS NULL OR u.gender = :gender)
        AND (:maxDob IS NULL OR u.date_of_birth <= :maxDob)
        AND (:minDob IS NULL OR u.date_of_birth > :minDob)
        AND (
            :doctorId IS NULL
            OR EXISTS (
                SELECT 1
                FROM appointments a
                JOIN schedule_assignments sa
                    ON a.schedule_id = sa.id
                WHERE a.patient_id = p.user_id
                  AND sa.doctor_id = :doctorId
            )
        )
        """,
            countQuery = """
        SELECT COUNT(*)
        FROM patients p
        JOIN users u ON p.user_id = u.user_id
        WHERE (
            :keyword IS NULL
            OR u.full_name COLLATE Vietnamese_100_CI_AI
               LIKE CONCAT('%', :keyword, '%') COLLATE Vietnamese_100_CI_AI
        )
        AND u.status = 'ACTIVE'
        AND (:gender IS NULL OR u.gender = :gender)
        AND (:maxDob IS NULL OR u.date_of_birth <= :maxDob)
        AND (:minDob IS NULL OR u.date_of_birth > :minDob)
        AND (
            :doctorId IS NULL
            OR EXISTS (
                SELECT 1
                FROM appointments a
                JOIN schedule_assignments sa
                    ON a.schedule_id = sa.id
                WHERE a.patient_id = p.user_id
                  AND sa.doctor_id = :doctorId
            )
        )
        """,
            nativeQuery = true
    )
    Page<Patient> findAllWithFilter(
            @Param("keyword") String keyword,
            @Param("gender") String gender,
            @Param("maxDob") LocalDate maxDob,
            @Param("minDob") LocalDate minDob,
            @Param("doctorId") UUID doctorId,
            Pageable pageable
    );

}
