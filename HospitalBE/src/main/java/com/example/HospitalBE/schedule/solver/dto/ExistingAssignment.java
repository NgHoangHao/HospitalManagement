package com.example.HospitalBE.schedule.solver.dto;

import java.time.LocalDate;
import java.util.UUID;

public record ExistingAssignment(
        UUID doctorId,
        LocalDate workDate,
        UUID shiftId,
        int workingMinutes
) {}