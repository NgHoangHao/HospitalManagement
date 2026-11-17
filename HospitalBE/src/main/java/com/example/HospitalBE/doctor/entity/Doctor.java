package com.example.HospitalBE.doctor.entity;

import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.user.entity.User;
import lombok.*;
import jakarta.persistence.*;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "doctors")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Doctor {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(length = 255,columnDefinition = "nvarchar(255)")
    private String specialty;

    @Column(unique = true, length = 50, name = "license_number")
    private String licenseNumber;

    @Column(name = "experience_years", nullable = false)
    private Integer experienceYears;

    @Column(name = "monthly_target_hours", nullable = false)
    private Integer monthlyTargetHours;

    /** Availability broadcast to patients and staff: AVAILABLE, BUSY or OFFLINE. */
    @Column(length = 20)
    private String status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY,orphanRemoval = true)
    private List<ScheduleAssignment> schedules;

}
