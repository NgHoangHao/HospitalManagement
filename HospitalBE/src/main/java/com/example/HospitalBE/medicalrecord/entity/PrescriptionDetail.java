package com.example.HospitalBE.medicalrecord.entity;
import lombok.*;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "prescription_details")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrescriptionDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID prescriptionDetailId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Prescription prescription;

    @Column(name = "medicine_name",columnDefinition ="nvarchar(255)")
    private String medicineName;

    @Column(nullable = false)
    private Integer quantity;

    @Column(length = 1000, columnDefinition = "nvarchar(1000)")
    private String instruction;
}
