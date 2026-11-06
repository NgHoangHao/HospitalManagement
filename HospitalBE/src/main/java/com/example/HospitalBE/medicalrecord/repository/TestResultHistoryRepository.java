package com.example.HospitalBE.medicalrecord.repository;

import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TestResultHistoryRepository extends JpaRepository<TestResultHistory, UUID> {

    List<TestResultHistory> findByTestResultIdOrderByCreatedAtAsc(UUID testResultId);
}
