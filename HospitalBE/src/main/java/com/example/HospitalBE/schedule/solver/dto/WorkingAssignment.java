package com.example.HospitalBE.schedule.solver.dto;


import java.time.LocalDate;
import java.util.UUID;

public record WorkingAssignment(
        UUID doctorId,
        UUID departmentId,
        UUID shiftId,
        LocalDate workDate
) {}