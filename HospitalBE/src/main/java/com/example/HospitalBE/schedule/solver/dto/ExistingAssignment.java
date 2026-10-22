package com.example.HospitalBE.schedule.solver.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record ExistingAssignment(
        UUID doctorId,
        LocalDate workDate,
        UUID shiftId,
        int workingMinutes,
        LocalTime startTime,
        LocalTime endTime,
        boolean overnight
) {}