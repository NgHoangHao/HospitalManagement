package com.example.HospitalBE.admin.repository;

import com.example.HospitalBE.admin.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.UUID;

public interface AdminRepository extends JpaRepository<Admin, UUID> {

}
