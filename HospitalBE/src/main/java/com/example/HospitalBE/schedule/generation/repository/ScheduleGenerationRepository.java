package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.ScheduleGeneration;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ScheduleGenerationRepository extends JpaRepository<ScheduleGeneration, UUID> {
    boolean existsByStatusAndYearAndMonth(GenerationStatus status, Integer year, Integer month);
}
