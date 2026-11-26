package com.example.HospitalBE.medicalrecord.entity;

import com.example.HospitalBE.medicalrecord.enums.TestResultItemFlag;
import lombok.*;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "test_result_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestResultItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID itemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_result_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private TestResult testResult;

    @Column(nullable = false, length = 100,columnDefinition = "nvarchar(255)")
    private String name;

    @Column(name = "item_value", length = 100)
    private String value;

    @Column(length = 50)
    private String unit;

    @Column(length = 100)
    private String referenceRange;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private TestResultItemFlag flag;

    @Column(name = "display_order")
    private Integer displayOrder;
}
