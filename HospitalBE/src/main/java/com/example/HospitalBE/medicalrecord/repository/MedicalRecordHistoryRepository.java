package com.example.HospitalBE.medicalrecord.repository;

import com.example.HospitalBE.medicalrecord.entity.MedicalRecordHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MedicalRecordHistoryRepository extends JpaRepository<MedicalRecordHistory, UUID> {

    List<MedicalRecordHistory> findByRecordIdOrderByCreatedAtAsc(UUID recordId);
}
