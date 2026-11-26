package com.example.HospitalBE.medicalrecord.entity;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.patient.entity.Patient;
import lombok.*;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "medical_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID recordId;

    @Column(name = "record_code", length = 30, unique = true)
    private String recordCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id")
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @OneToOne
    @JoinColumn(name = "appointment_id", unique = true)
    private Appointment appointment;

    @Column(name = "visit_date")
    private LocalDateTime visitDate;

    @Column(length = 2000, columnDefinition = "nvarchar(2000)")
    private String symptoms;

    @Column(name = "clinical_findings", length = 2000, columnDefinition = "nvarchar(2000)")
    private String clinicalFindings;

    @Column(length = 1000, columnDefinition = "nvarchar(1000)")
    private String diagnosis;

    @Column(length = 1000, columnDefinition = "nvarchar(1000)")
    private String treatment;

    @Column(name = "treatment_plan", length = 2000, columnDefinition = "nvarchar(2000)")
    private String treatmentPlan;

    @Column(length = 1000, columnDefinition = "nvarchar(1000)")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private MedicalRecordStatus status;

    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    @Column(name = "confirmed_by")
    private UUID confirmedBy;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancelled_by")
    private UUID cancelledBy;

    @Column(name = "cancel_reason", length = 500, columnDefinition = "nvarchar(500)")
    private String cancelReason;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Builder.Default
    @OneToMany(mappedBy = "medicalRecord", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<TestResult> testResults = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "medicalRecord", cascade = CascadeType.ALL, orphanRemoval = true,
            fetch = FetchType.LAZY)
    @OrderBy("createdAt ASC")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<MedicalRecordServiceItem> services = new ArrayList<>();

    @OneToOne(mappedBy = "medicalRecord", cascade = CascadeType.ALL)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Prescription prescription;

    @Transient
    public TestResult getTestResult() {
        if (testResults == null || testResults.isEmpty()) {
            return null;
        }
        return testResults.get(0);
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
        if (status == null) {
            status = MedicalRecordStatus.DRAFT;
        }
        if (visitDate == null) {
            visitDate = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
