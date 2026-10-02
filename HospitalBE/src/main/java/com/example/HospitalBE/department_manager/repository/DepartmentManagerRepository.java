package com.example.HospitalBE.department_manager.repository;

import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface DepartmentManagerRepository extends JpaRepository<DepartmentManager, UUID> {
}
