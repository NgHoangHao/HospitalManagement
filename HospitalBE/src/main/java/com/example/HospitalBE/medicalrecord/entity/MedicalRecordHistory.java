package com.example.HospitalBE.medicalrecord.entity;

import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import lombok.*;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "medical_record_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicalRecordHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID historyId;

    @Column(name = "record_id", nullable = false)
    private UUID recordId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RecordAuditAction action;

    @Column(name = "actor_id")
    private UUID actorId;

    @Column(length = 500, columnDefinition = "nvarchar(500)")
    private String reason;

    @Column(name = "snapshot_json", columnDefinition = "nvarchar(max)")
    private String snapshotJson;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
