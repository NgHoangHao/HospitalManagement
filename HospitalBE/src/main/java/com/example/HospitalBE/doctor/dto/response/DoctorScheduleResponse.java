package com.example.HospitalBE.doctor.dto.response;

import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
@Builder
public class DoctorScheduleResponse {
    private UUID scheduleId;
    private LocalDate workDate;

    // Shift info
    private UUID shiftId;
    private String shiftCode;
    private String shiftName;
    private LocalTime shiftStartTime;
    private LocalTime shiftEndTime;

    // Department info
    private UUID departmentId;
    private String departmentName;

    // Room info (nullable — HOSPITAL_DUTY may not have a room)
    private UUID roomId;
    private String roomNumber;
    private String roomName;

    private AssignmentType assignmentType;
    private Integer workingMinutes;
    private Boolean overtime;
    private AssignmentStatus status;
}
