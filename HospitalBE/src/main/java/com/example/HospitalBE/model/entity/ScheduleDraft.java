package com.example.HospitalBE.model.entity;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.model.enums.schedule.Day;

import com.example.HospitalBE.model.enums.schedule.ScheduleDraftStatus;
import com.example.HospitalBE.room.entity.Room;
import lombok.*;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "schedule_drafts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleDraft {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID scheduleDraftId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "generation_id", nullable = false)
    private ScheduleGeneration generation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(nullable = false)
    private LocalDate scheduleDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Day dayOfWeek;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    @Column(nullable = false)
    private Boolean isValid;

    @Column(length = 500)
    private String conflictMessage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ScheduleDraftStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (isValid == null) {
            isValid = true;
        }

        if (status == null) {
            status = ScheduleDraftStatus.DRAFT;
        }

        if (scheduleDate != null) {
            dayOfWeek = Day.valueOf(
                    scheduleDate.getDayOfWeek().name()
            );
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();

        if (scheduleDate != null) {
            dayOfWeek = Day.valueOf(
                    scheduleDate.getDayOfWeek().name()
            );
        }
    }
}