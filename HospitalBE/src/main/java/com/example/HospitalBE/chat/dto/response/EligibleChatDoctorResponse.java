package com.example.HospitalBE.chat.dto.response;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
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
public class EligibleChatDoctorResponse {
    private UUID doctorId;
    private String doctorName;
    private String doctorAvatar;
    private String specialty;
    private String departmentName;
    private LocalDate lastAppointmentDate;
    private LocalDateTime lastAppointmentStartTime;
    private String lastAppointmentTimeSlot;
    private AppointmentStatus lastAppointmentStatus;
    private int totalAppointments;
    private UUID conversationId;
}

