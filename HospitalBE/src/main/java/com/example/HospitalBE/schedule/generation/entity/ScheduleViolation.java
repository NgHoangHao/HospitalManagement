package com.example.HospitalBE.schedule.generation.entity;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.schedule.generation.enums.ViolationType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "schedule_violations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleViolation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "generation_id", nullable = false)
    private ScheduleGeneration generation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @Column(name = "work_date")
    private LocalDate workDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ViolationType type;

    @Column(nullable = false, length = 1000)
    private String message;

    @Column(nullable = false)
    private Integer minutes;
}

