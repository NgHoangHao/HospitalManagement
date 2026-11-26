package com.example.HospitalBE.medicalrecord.entity;

import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.service.entity.Service;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * A hospital service the doctor ordered during one visit, with its own lifecycle.
 *
 * <p>The unit price is a snapshot: later price changes on the service must not
 * rewrite the history of a closed medical record or an issued invoice.</p>
 *
 * <p>There is no queue number. Service staff work the room's pending list in
 * {@code createdAt} order, i.e. the order in which the doctor ordered them.</p>
 */
@Entity
@Table(name = "medical_record_services")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicalRecordServiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID recordServiceId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "record_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private MedicalRecord medicalRecord;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Service service;

    @Column(nullable = false)
    @Builder.Default
    private int quantity = 1;

    /** Price snapshot taken when the doctor ordered the service. */
    @Column(name = "unit_price", precision = 18, scale = 2)
    private BigDecimal unitPrice;

    // ------------------------------------------------------------- lifecycle

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private ServiceRequestStatus status = ServiceRequestStatus.ORDERED;

    @Column(name = "clinical_reason", length = 1000)
    private String clinicalReason;

    @Column(length = 1000)
    private String instructions;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Room room;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    @Column(name = "performed_by")
    private UUID performedBy;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "completion_notes", length = 2000)
    private String completionNotes;

    /** Set when the service produced a lab/test result. */
    @Column(name = "test_result_id")
    private UUID testResultId;

    @Column(name = "cancel_reason", length = 500)
    private String cancelReason;

    @Column(name = "hold_reason", length = 500)
    private String holdReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /** Billable once the service has actually been performed. */
    @Transient
    public boolean isBillable() {
        return status == ServiceRequestStatus.COMPLETED;
    }

    public void transitionTo(ServiceRequestStatus target) {
        if (!status.canTransitionTo(target)) {
            throw new IllegalStateException(
                    "Invalid service request transition " + status + " -> " + target);
        }
        status = target;
        updatedAt = LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
        if (status == null) {
            status = ServiceRequestStatus.ORDERED;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
