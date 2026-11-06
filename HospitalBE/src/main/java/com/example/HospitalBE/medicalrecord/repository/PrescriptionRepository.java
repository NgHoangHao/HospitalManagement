package com.example.HospitalBE.medicalrecord.repository;

import com.example.HospitalBE.medicalrecord.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, UUID> {

    boolean existsByMedicalRecordRecordId(UUID recordId);

    @Query("""
        SELECT p FROM Prescription p
        LEFT JOIN FETCH p.medicalRecord r
        LEFT JOIN FETCH r.patient pt
        LEFT JOIN FETCH r.doctor d
        LEFT JOIN FETCH p.details
        WHERE p.prescriptionId = :prescriptionId
    """)
    Optional<Prescription> findDetailById(@Param("prescriptionId") UUID prescriptionId);

    @Query("""
        SELECT p FROM Prescription p
        LEFT JOIN FETCH p.medicalRecord r
        LEFT JOIN FETCH r.patient pt
        LEFT JOIN FETCH r.doctor d
        LEFT JOIN FETCH p.details
        WHERE r.recordId = :recordId
    """)
    Optional<Prescription> findDetailByRecordId(@Param("recordId") UUID recordId);
}

