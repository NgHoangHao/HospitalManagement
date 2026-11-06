package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class MedicalRecordSummaryResponse {
    private UUID recordId;
    private String recordCode;
    private UUID patientId;
    private String patientName;
    private UUID doctorId;
    private String doctorName;
    private UUID departmentId;
    private String departmentName;
    private UUID appointmentId;
    private LocalDateTime visitDate;
    private String diagnosis;
    private MedicalRecordStatus status;
    private long testResultCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime cancelledAt;
    private String cancelReason;
}
