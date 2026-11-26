package com.example.HospitalBE.doctor.dto.response;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * One ticket in the logged-in doctor's own queue for a given day.
 * The queue number is the one printed on the patient's booking.
 */
@Data
@Builder
public class DoctorQueueItemResponse {
    private UUID appointmentId;
    private Integer queueNumber;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private AppointmentStatus status;
    private String reason;

    /**
     * Triage priority of the ticket: EMERGENCY, PRIORITY, SCHEDULED or WALK_IN.
     * Derived from the appointment when the visit was booked.
     */
    private String priority;

    private UUID patientId;
    private String patientName;
    private String patientPhone;
    private String patientGender;
    private String patientDateOfBirth;

    private UUID roomId;
    private String roomName;
    private String departmentName;

    /** Medical record already created for this appointment, when it exists. */
    private UUID medicalRecordId;
    private String recordCode;
}
