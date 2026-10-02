package com.example.HospitalBE.department_manager.entity;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.user.entity.User;
import lombok.*;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "department_managers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartmentManager {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(length = 50)
    private String employeeCode;

}
