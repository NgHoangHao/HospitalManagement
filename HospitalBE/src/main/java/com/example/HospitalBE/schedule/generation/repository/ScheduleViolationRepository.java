package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.ScheduleViolation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ScheduleViolationRepository extends JpaRepository<ScheduleViolation, UUID> {
    void deleteByGeneration_Id(UUID generationId);
}
