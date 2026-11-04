package com.example.HospitalBE.appointment.dto.response;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentResponse {

    private UUID appointmentId;

    private String appointmentCode;

    private String doctorName;

    private String specialty;

    private String doctorAvatar;

    private String departmentName;

    private String roomName;

    private String roomNumber;

    private String floor;

    private String queueNumber;

    private AppointmentStatus status;

    private String reason;

    private String timeSlot;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate date;
}
