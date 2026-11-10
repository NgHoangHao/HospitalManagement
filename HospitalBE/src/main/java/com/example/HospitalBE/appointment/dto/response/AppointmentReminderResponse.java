package com.example.HospitalBE.appointment.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

/** Slimmed-down appointment data needed to build the reminder email. */
@Data
@Builder
public class AppointmentReminderResponse {
    private UUID appointmentId;
    private String patientEmail;
    private String patientName;
    private String doctorName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String roomName;
    private String floor;
    private String departmentName;
}

