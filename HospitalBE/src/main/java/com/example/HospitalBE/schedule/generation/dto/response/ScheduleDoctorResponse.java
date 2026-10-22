package com.example.HospitalBE.schedule.generation.dto.response;

import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;

import java.util.UUID;

/**
 * One doctor working inside a room schedule (room + date + shift).
 * A room schedule can contain several doctors at the same time.
 */
public record ScheduleDoctorResponse(
        UUID scheduleAssignmentId,
        UUID doctorId,
        String doctorName,
        Integer workingMinutes,
        Boolean overtime,
        AssignmentStatus status
) {
}
