package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class MedicalRecordUpdateRequest {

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

    /** Replaces the performed services when present. */
    private List<UUID> serviceIds;

}
