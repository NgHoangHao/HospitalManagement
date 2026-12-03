package com.example.HospitalBE.schedule.generation.entity;

import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "schedule_generations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleGeneration {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(name = "year_value", nullable = false)
    private Integer year;

    @Column(name = "month_value", nullable = false)
    private Integer month;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private GenerationStatus status;

    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    @Column(nullable = false)
    private Integer totalDoctors;

    @Column(nullable = false)
    private Integer targetMinutes;

    @Column(nullable = false)
    private Integer assignedMinutes;

    @Column(nullable = false)
    private Integer shortageMinutes;

    @Column(length = 1000)
    private String errorMessage;
}
