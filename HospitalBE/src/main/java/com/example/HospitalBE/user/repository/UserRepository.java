package com.example.HospitalBE.user.repository;

import com.example.HospitalBE.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
}
