package com.example.HospitalBE.schedule.solver.dto;

import java.time.LocalTime;
import java.util.UUID;

public record ShiftDefinition(
        UUID shiftId,
        String code,
        LocalTime startTime,
        LocalTime endTime,
        int durationMinutes,
        boolean overnight
) {}
