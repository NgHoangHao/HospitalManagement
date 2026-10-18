package com.example.HospitalBE.schedule.generation.dto.response;

import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;

import java.time.LocalDate;
import java.util.UUID;

public record ScheduleAssignmentResponse (
        UUID scheduleAssignmentId,
        UUID scheduleGenerationId,
        UUID doctorId,
        String doctorName,
        String departmentName,
        String shiftName,
        String roomName,
        LocalDate workDate,
        AssignmentType type,
        Integer workingMinutes,
        Boolean overtime,
        AssignmentStatus status
){
}
