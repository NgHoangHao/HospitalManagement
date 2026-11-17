package com.example.HospitalBE.doctor.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * A patient treated by the logged-in doctor, summarised from their appointments so the
 * doctor's patient directory works from real data instead of a local fixture.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DoctorPatientSummaryResponse {
    private UUID patientId;
    private String fullName;
    private String phone;
    private String email;
    private String gender;
    private String dateOfBirth;
    private String bloodType;

    /** Most recent visit of this patient with the doctor. */
    private LocalDateTime lastVisitAt;
    private int totalVisits;
    private int completedVisits;

    /** Latest complaint recorded for the patient. */
    private String lastReason;
}
