package com.example.HospitalBE.schedule.generation.dto.request;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record CreateDoctorScheduleRequest(
        @NotNull UUID doctorId,
        @NotNull UUID shiftId,
        UUID roomId,
        @NotNull LocalDate workDate
        ) {
}
