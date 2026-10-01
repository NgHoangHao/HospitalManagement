package com.example.HospitalBE.role.repository;

import com.example.HospitalBE.role.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface RoleRepository extends JpaRepository<Role, UUID> {

    boolean existsByRoleNameIgnoreCase(String roleName);
    
    Optional<Role> findByRoleName(String roleName);
}