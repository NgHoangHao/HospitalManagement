package com.example.HospitalBE.schedule.solver.dto;

import java.util.UUID;

public record DoctorWorkload(
        UUID doctorId,
        int targetMinutes,
        int assignedMinutes
) {
    public int shortageMinutes() {
        return Math.max(0, targetMinutes - assignedMinutes);
    }
}
