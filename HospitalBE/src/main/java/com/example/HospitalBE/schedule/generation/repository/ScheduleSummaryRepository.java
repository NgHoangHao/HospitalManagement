package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.ScheduleSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ScheduleSummaryRepository extends JpaRepository<ScheduleSummary, UUID> {
    void deleteByGeneration_Id(UUID generationId);

    @Query("""
        SELECT s FROM ScheduleSummary s
        JOIN FETCH s.doctor d
        JOIN FETCH d.user u
        WHERE s.generation.id = :generationId
        ORDER BY u.fullName ASC
    """)
    List<ScheduleSummary> findByGenerationIdWithDoctor(@Param("generationId") UUID generationId);
}
