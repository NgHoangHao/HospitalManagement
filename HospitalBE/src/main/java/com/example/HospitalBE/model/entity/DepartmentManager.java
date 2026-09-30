package com.example.HospitalBE.model.entity;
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
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(length = 50)
    private String employeeCode;

}
