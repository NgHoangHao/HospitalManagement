package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.ScheduleSummary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ScheduleSummaryRepository extends JpaRepository<ScheduleSummary, UUID> {
    void deleteByGeneration_Id(UUID generationId);
}
