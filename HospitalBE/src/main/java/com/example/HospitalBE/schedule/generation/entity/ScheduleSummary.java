package com.example.HospitalBE.schedule.generation.entity;

import com.example.HospitalBE.doctor.entity.Doctor;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "schedule_summaries",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_summary_generation_doctor",
                columnNames = {"generation_id", "doctor_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleSummary {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "generation_id", nullable = false)
    private ScheduleGeneration generation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(nullable = false)
    private Integer targetMinutes;

    @Column(nullable = false)
    private Integer assignedMinutes;

    @Column(nullable = false)
    private Integer shortageMinutes;

    @Column(nullable = false)
    private Integer roomAssignedMinutes;

    @Column(nullable = false)
    private Integer hospitalDutyMinutes;

    @Column(nullable = false)
    private Boolean targetFulfilled;
}
