package com.example.HospitalBE.department.repository;

import com.example.HospitalBE.department.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;
@Repository
public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    boolean existsByDepartmentName(String departmentName);

    boolean existsByDepartmentNameContainingIgnoreCase(String departmentName);

    java.util.List<Department> findByDepartmentName(String departmentName);
}
