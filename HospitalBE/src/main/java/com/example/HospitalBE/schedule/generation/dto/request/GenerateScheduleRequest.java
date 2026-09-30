package com.example.HospitalBE.schedule.generation.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record GenerateScheduleRequest(
        @NotNull @Min(2026) Integer year,
        @NotNull @Min(1) @Max(12) Integer month
) {
}
