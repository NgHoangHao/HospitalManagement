package com.example.HospitalBE.appointment.dto.request;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentSlot {
    private String slotId;
    private UUID scheduleId;
    private UUID roomId;
    private UUID doctorId;
    private UUID departmentId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer queueNumber;
    private AppointmentStatus status;
    private String shiftType;
}

