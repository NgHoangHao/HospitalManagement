package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class MedicalRecordResponse {
    private UUID recordId;
    private String recordCode;
    private UUID patientId;
    private String patientName;
    private String patientCode;
    private String patientGender;
    private UUID doctorId;
    private String doctorName;
    private UUID departmentId;
    private String departmentName;
    private UUID appointmentId;
    private LocalDateTime appointmentStartTime;
    private LocalDateTime visitDate;
    private String symptoms;
    private String clinicalFindings;
    private String diagnosis;
    private String treatmentPlan;
    private String treatment;
    private String notes;
    private MedicalRecordStatus status;
    private LocalDateTime confirmedAt;
    private UUID confirmedBy;
    private LocalDateTime cancelledAt;
    private UUID cancelledBy;
    private String cancelReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<TestResultResponse> testResults = new ArrayList<>();
    private List<PatientVisitHistoryResponse.ServiceEntry> services = new ArrayList<>();
    private List<PatientVisitHistoryResponse.PrescriptionEntry> prescriptions = new ArrayList<>();
    private UUID invoiceId;
    private String invoiceCode;
    private List<MedicalRecordHistoryResponse> history = new ArrayList<>();
}
