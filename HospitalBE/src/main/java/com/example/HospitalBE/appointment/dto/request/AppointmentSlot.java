package com.example.HospitalBE.appointment.dto.request;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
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

    public AppointmentStatus getAppointmentStatus() {
        return status;
    }
}

