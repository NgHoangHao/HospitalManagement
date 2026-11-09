package com.example.HospitalBE.appointment.dto.response;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentDetailResponse {

    private UUID appointmentId;

    private String appointmentCode;

    private String doctorName;

    private String doctorTitle;

    private String specialty;

    private String doctorAvatar;

    private String departmentName;

    private String roomName;

    private String roomNumber;

    private String floor;

    private String queueNumber;

    private AppointmentStatus status;
    private LocalDateTime patientConfirmedAt;
    private UUID confirmedBy;

    private Long consultationFee;

    private String reason;

    private String timeSlot;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime startTime;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime endTime;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate date;
}
