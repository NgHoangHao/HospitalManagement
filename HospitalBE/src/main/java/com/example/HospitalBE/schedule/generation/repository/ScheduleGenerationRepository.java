package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.ScheduleGeneration;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ScheduleGenerationRepository extends JpaRepository<ScheduleGeneration, UUID> {
    boolean existsByStatusAndYearAndMonth(GenerationStatus status, Integer year, Integer month);

    boolean existsByDepartment_DepartmentIdAndYearAndMonthAndStatusIn(
            UUID departmentId,
            Integer year,
            Integer month,
            Collection<GenerationStatus> statuses);

    boolean existsByDepartmentIsNullAndYearAndMonthAndStatusIn(
            Integer year,
            Integer month,
            Collection<GenerationStatus> statuses);

    @Query("""
        SELECT sg FROM ScheduleGeneration sg
        LEFT JOIN FETCH sg.department
        ORDER BY sg.startedAt DESC
    """)
    List<ScheduleGeneration> findAllWithDepartmentOrderByStartedAtDesc();

    @Query("""
        SELECT sg FROM ScheduleGeneration sg
        JOIN FETCH sg.department dep
        WHERE dep.departmentId = :departmentId
        ORDER BY sg.startedAt DESC
    """)
    List<ScheduleGeneration> findByDepartmentIdWithDepartmentOrderByStartedAtDesc(
            @Param("departmentId") UUID departmentId);
}
