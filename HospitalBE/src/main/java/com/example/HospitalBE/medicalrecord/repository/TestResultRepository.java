package com.example.HospitalBE.medicalrecord.repository;

import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TestResultRepository extends JpaRepository<TestResult, UUID>,
        JpaSpecificationExecutor<TestResult> {

    List<TestResult> findByMedicalRecordRecordIdOrderByTestDateDesc(UUID recordId);

    long countByMedicalRecordRecordId(UUID recordId);

    boolean existsByMedicalRecordRecordIdAndStatusNot(UUID recordId,
                                                     TestStatus status);

    @Query("""
        SELECT t FROM TestResult t
        LEFT JOIN FETCH t.medicalRecord r
        LEFT JOIN FETCH r.patient p
        LEFT JOIN FETCH p.user pu
        LEFT JOIN FETCH r.doctor d
        LEFT JOIN FETCH d.user du
        LEFT JOIN FETCH t.items
        WHERE t.testResultId = :testResultId
    """)
    Optional<TestResult> findDetailById(@Param("testResultId") UUID testResultId);

    @Query("""
        SELECT DISTINCT t FROM TestResult t
        LEFT JOIN FETCH t.medicalRecord r
        LEFT JOIN FETCH t.items
        WHERE t.medicalRecord.recordId = :recordId
        ORDER BY t.testDate DESC
    """)
    List<TestResult> findAllByRecordWithItems(@Param("recordId") UUID recordId);
}
