package com.example.HospitalBE.appointment.dto.response;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Appointment as seen by staff (department manager). Unlike {@link AppointmentResponse} it
 * carries the information needed to triage a department's schedule without exposing patient
 * credentials: who is coming, which doctor, which room and when.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartmentAppointmentResponse {
    private UUID appointmentId;
    private UUID patientId;
    private String patientName;
    private String patientPhone;
    private String patientGender;
    private LocalDate patientDateOfBirth;
    private UUID scheduleId;
    private UUID doctorId;
    private String doctorName;
    private UUID departmentId;
    private String departmentName;
    private UUID roomId;
    private String roomNumber;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private AppointmentStatus status;
    private Integer queueNumber;
    private String reason;
    private LocalDateTime createdAt;
}
