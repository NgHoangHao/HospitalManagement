package com.example.HospitalBE.patient.entity;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.user.entity.User;
import lombok.*;
import jakarta.persistence.*;
import java.util.List;
import java.util.UUID;

import com.example.HospitalBE.user.enums.PatientStatus;

@Entity
@Table(name = "patients")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patient {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column( unique = true, length = 255)
    private String citizenId;

    @Column(name = "blood_sugar", nullable = true)
    private Double bloodSugar;

    @Column(name = "blood_type", nullable = true)
    private Double bloodType;

    @Column( nullable = true)
    private Double weight;

    @Column(nullable = true)
    private Double temperature;

    @Builder.Default
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private PatientStatus status = PatientStatus.UNVERIFIED;

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Appointment> appointments;

    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Invoice> invoices;

}
