package com.example.HospitalBE.medicalrecord.repository;

import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, UUID>,
        JpaSpecificationExecutor<MedicalRecord> {

    boolean existsByAppointmentAppointmentId(UUID appointmentId);

    Optional<MedicalRecord> findByAppointmentAppointmentId(UUID appointmentId);

    boolean existsByRecordCode(String recordCode);

    long countByRecordCodeStartingWith(String prefix);

    @Query("""
        SELECT r FROM MedicalRecord r
        LEFT JOIN FETCH r.patient p
        LEFT JOIN FETCH p.user pu
        LEFT JOIN FETCH r.doctor d
        LEFT JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        LEFT JOIN FETCH r.appointment a
        WHERE r.recordId = :recordId
    """)
    Optional<MedicalRecord> findDetailById(@Param("recordId") UUID recordId);

    @Query("""
        SELECT r FROM MedicalRecord r
        LEFT JOIN FETCH r.patient p
        LEFT JOIN FETCH p.user pu
        LEFT JOIN FETCH r.doctor d
        LEFT JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        LEFT JOIN FETCH r.appointment a
        WHERE r.recordId = :recordId
          AND p.userId = :patientId
    """)
    Optional<MedicalRecord> findDetailByIdAndPatient(@Param("recordId") UUID recordId,
                                                     @Param("patientId") UUID patientId);

    @Query("""
        SELECT r FROM MedicalRecord r
        LEFT JOIN FETCH r.patient p
        LEFT JOIN FETCH p.user pu
        LEFT JOIN FETCH r.doctor d
        LEFT JOIN FETCH d.user du
        LEFT JOIN FETCH d.department dep
        LEFT JOIN FETCH r.appointment a
        WHERE p.userId = :patientId
        ORDER BY r.visitDate DESC
    """)
    List<MedicalRecord> findAllByPatientIdWithDetails(@Param("patientId") UUID patientId);

    @Query("""
        SELECT r.status, COUNT(r) FROM MedicalRecord r
        GROUP BY r.status
    """)
    List<Object[]> countGroupedByStatus();

    long countByStatus(MedicalRecordStatus status);

    long countByPatient_UserId(UUID patientId);
}
