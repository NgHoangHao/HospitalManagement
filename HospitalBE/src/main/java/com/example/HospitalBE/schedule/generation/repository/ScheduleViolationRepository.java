package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.ScheduleViolation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ScheduleViolationRepository extends JpaRepository<ScheduleViolation, UUID> {
    void deleteByGeneration_Id(UUID generationId);

    @Query("""
        SELECT v FROM ScheduleViolation v
        LEFT JOIN FETCH v.doctor d
        LEFT JOIN FETCH d.user u
        WHERE v.generation.id = :generationId
        ORDER BY v.minutes DESC
    """)
    List<ScheduleViolation> findByGenerationIdWithDoctor(@Param("generationId") UUID generationId);
}
