package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class MedicalRecordHistoryResponse {
    private UUID historyId;
    private RecordAuditAction action;
    private UUID actorId;
    private String reason;
    private String snapshotJson;
    private LocalDateTime createdAt;
}
