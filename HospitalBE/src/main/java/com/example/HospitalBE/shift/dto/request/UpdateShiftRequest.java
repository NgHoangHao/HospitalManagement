package com.example.HospitalBE.shift.dto.request;

import com.example.HospitalBE.shift.enums.ShiftType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalTime;

public record UpdateShiftRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull LocalTime startTime,
        @NotNull LocalTime endTime,
        @NotNull @Positive Integer durationMinutes,
        @NotNull ShiftType type,
        @NotNull Boolean overnight,
        @NotNull Boolean active
) {
}
