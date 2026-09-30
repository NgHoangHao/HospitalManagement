package com.example.HospitalBE.shift.dto.response;

import com.example.HospitalBE.shift.enums.ShiftType;

import java.time.LocalTime;
import java.util.UUID;

public record ShiftResponse(
        UUID id, String code, String name, LocalTime startTime, LocalTime endTime,
        Integer durationMinutes, ShiftType type, Boolean overnight, Boolean active
) {
}
