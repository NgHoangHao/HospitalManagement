package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class MedicalRecordCreateRequest {

    private UUID appointmentId;

    private UUID patientId;

    private UUID doctorId;

    @PastOrPresent(message = "Visit date must not be in the future")
    private LocalDateTime visitDate;

    @Size(max = 2000, message = "Symptoms must not exceed 2000 characters")
    private String symptoms;

    @Size(max = 2000, message = "Clinical findings must not exceed 2000 characters")
    private String clinicalFindings;

    @Size(max = 1000, message = "Diagnosis must not exceed 1000 characters")
    private String diagnosis;

    @Size(max = 2000, message = "Treatment plan must not exceed 2000 characters")
    private String treatmentPlan;

    @Size(max = 1000, message = "Notes must not exceed 1000 characters")
    private String notes;

    /** Hospital services performed during this visit. */
    private List<UUID> serviceIds;


    public boolean hasAppointment() {
        return appointmentId != null;
    }

    /**
     * Validation of the appointment/patient/doctor combination is performed in the service layer
     * because it depends on the database (role of the caller, appointment ownership, etc.).
     */
    @NotNull(message = "Either appointmentId or both patientId and doctorId are required")
    public Object getReference() {
        if (appointmentId != null) {
            return appointmentId;
        }
        if (patientId != null && doctorId != null) {
            return patientId;
        }
        return null;
    }
}
