package com.example.HospitalBE.schedule.generation.dto.response;

import com.example.HospitalBE.schedule.generation.enums.ViolationType;

import java.time.LocalDate;
import java.util.UUID;

public record ScheduleViolationResponse(
        UUID id,
        UUID doctorId,
        String doctorName,
        LocalDate workDate,
        ViolationType type,
        String message,
        Integer minutes
) {}
