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

    @Column(nullable = false, unique = true, length = 255)
    private String citizenId;

    @Column(length = 10)
    private String bloodType;

    @Column(length = 100)
    private String healthInsuranceCode;

    @Builder.Default
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private PatientStatus status = PatientStatus.UNVERIFIED;

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Appointment> appointments;

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Invoice> invoices;
}
