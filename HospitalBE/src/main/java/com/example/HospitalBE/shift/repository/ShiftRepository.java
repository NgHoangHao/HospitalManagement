package com.example.HospitalBE.shift.repository;

import com.example.HospitalBE.shift.entity.Shift;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ShiftRepository extends JpaRepository<Shift, UUID> {
    boolean existsByCode(String code);

    boolean existsByName(String name);
}
