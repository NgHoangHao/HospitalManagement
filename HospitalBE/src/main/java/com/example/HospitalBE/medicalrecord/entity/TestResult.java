package com.example.HospitalBE.medicalrecord.entity;

import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import lombok.*;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "test_results")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID testResultId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "record_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private MedicalRecord medicalRecord;

    @Column(name = "test_type", length = 50, columnDefinition = "nvarchar(50)")
    private String testType;

    @Column(nullable = false, length = 255,columnDefinition = "nvarchar(255)")
    private String testName;

    @Column(name = "test_date")
    private LocalDateTime testDate;

    @Column(length = 1000, columnDefinition = "nvarchar(1000)")
    private String result;

    @Column(length = 50)
    private String unit;

    @Column(length = 255)
    private String normalRange;

    @Column(length = 1000, columnDefinition = "nvarchar(1000)")
    private String interpretation;

    @Column(name = "test_result_url", nullable = false)
    private String testResultUrl;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TestStatus status;

    @Column(name = "performed_by")
    private UUID performedBy;

    @Column(name = "verified_by")
    private UUID verifiedBy;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "cancelled_by")
    private UUID cancelledBy;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancel_reason", length = 500, columnDefinition = "nvarchar(500)")
    private String cancelReason;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Builder.Default
    @OneToMany(mappedBy = "testResult", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("displayOrder ASC")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<TestResultItem> items = new ArrayList<>();

    public void replaceItems(List<TestResultItem> newItems) {
        if (items == null) {
            items = new ArrayList<>();
        } else {
            items.clear();
        }
        if (newItems == null) {
            return;
        }
        int order = 0;
        for (TestResultItem item : newItems) {
            item.setTestResult(this);
            item.setDisplayOrder(order++);
            items.add(item);
        }
    }

    public void addItem(TestResultItem item) {
        if (items == null) {
            items = new ArrayList<>();
        }
        item.setTestResult(this);
        if (item.getDisplayOrder() == null) {
            item.setDisplayOrder(items.size());
        }
        items.add(item);
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
        if (status == null) {
            status = TestStatus.DRAFT;
        }
        if (testDate == null) {
            testDate = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
