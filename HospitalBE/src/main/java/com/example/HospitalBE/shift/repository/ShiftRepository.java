package com.example.HospitalBE.shift.repository;

import com.example.HospitalBE.shift.entity.Shift;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ShiftRepository extends JpaRepository<Shift, UUID> {
    boolean existsByShiftCode(String shiftCode);

    boolean existsByShiftName(String shiftName);

    List<Shift> findByActiveTrueOrderByStartTimeAsc();
}
