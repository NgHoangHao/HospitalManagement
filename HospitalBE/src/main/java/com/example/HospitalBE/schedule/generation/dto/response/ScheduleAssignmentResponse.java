package com.example.HospitalBE.schedule.generation.dto.response;

import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

/**
 * A room schedule: one room for one date and one shift.
 * Several doctors can work together in the room, so they are returned
 * as a list instead of one response per doctor.
 */
public record ScheduleAssignmentResponse(
        UUID roomId,
        String roomName,
        UUID shiftId,
        String shiftName,
        LocalDate workDate,
        LocalTime startTime,
        LocalTime endTime,
        String departmentName,
        AssignmentType type,
        AssignmentStatus status,
        List<ScheduleDoctorResponse> doctors
) {
}
