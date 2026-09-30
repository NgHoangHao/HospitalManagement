package com.example.HospitalBE.schedule.solver.dto;

import java.util.UUID;

public record DoctorCandidate(
        UUID doctorId,
        UUID departmentId,
        int monthlyTargetMinutes,
        boolean active
) {}

