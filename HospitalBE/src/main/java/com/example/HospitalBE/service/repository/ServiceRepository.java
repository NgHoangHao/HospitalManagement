package com.example.HospitalBE.service.repository;

import com.example.HospitalBE.service.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ServiceRepository extends JpaRepository<Service, UUID> {
    boolean existsByServiceNameIgnoreCaseAndDepartment_DepartmentId(String serviceName, UUID departmentId);

    boolean existsByServiceNameIgnoreCaseAndDepartment_DepartmentIdAndServiceIdNot(String serviceName, UUID departmentId, UUID serviceId);

    List<Service> findByDepartment_DepartmentId(UUID departmentId);

    List<Service> findByIsActive(Boolean isActive);

    List<Service> findByDepartment_DepartmentIdAndIsActive(UUID departmentId, Boolean isActive);
}
