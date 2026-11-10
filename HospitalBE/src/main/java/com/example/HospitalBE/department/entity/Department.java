package com.example.HospitalBE.department.entity;

import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.service.entity.Service;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import com.example.HospitalBE.room.entity.Room;
import lombok.*;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "departments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID departmentId;

    @Column(nullable = false, length = 255,columnDefinition = "nvarchar(255)")
    private String departmentName;

    @Column(length = 255,columnDefinition = "nvarchar(255)")
    private String description;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private DepartmentStatus status;

    @Column(length = 500)
    private String imageUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;


    @OneToMany(mappedBy = "department", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Room> rooms;

    @OneToMany(mappedBy = "department", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Doctor> doctors;

    @OneToMany(mappedBy = "department", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<DepartmentManager> departmentManagers;

    @OneToMany(mappedBy = "department", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Service> services;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum Status {
        ACTIVE, INACTIVE
    }
}
