package com.example.HospitalBE.shift.repository;

import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.enums.ShiftType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ShiftRepository extends JpaRepository<Shift, UUID> {
    boolean existsByShiftCode(String shiftCode);

    boolean existsByShiftName(String shiftName);

    List<Shift> findByActiveTrueOrderByStartTimeAsc();

    List<Shift> findByActiveTrueAndTypeInOrderByStartTimeAsc(Collection<ShiftType> types);
}
