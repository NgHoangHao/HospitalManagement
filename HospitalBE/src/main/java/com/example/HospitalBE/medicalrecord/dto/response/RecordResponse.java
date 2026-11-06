package com.example.HospitalBE.medicalrecord.dto.response;

import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
@Data
public class RecordResponse {
    private UUID recordId;
    private String recordCode;
    private String doctorName;
    private String departmentName;
    private UUID appointmentId;
    private LocalDateTime visitDate;
    private String symptoms;
    private String clinicalFindings;
    private String diagnosis;
    private String treatmentPlan;
    private String treatment;
    private String notes;
    private MedicalRecordStatus status;
}
