package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.example.HospitalBE.model.enums.record.TestStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class TestResultResponse {
    private UUID testResultId;
    private UUID medicalRecordId;
    private String recordCode;
    private String testType;
    private String testName;
    private LocalDateTime testDate;
    private String unit;
    private String normalRange;
    private String interpretation;
    /** Derived summary of the items, kept for compatibility with the legacy single-value field. */
    private String result;
    private TestStatus status;
    private UUID performedBy;
    private String performedByName;
    private UUID verifiedBy;
    private String verifiedByName;
    private LocalDateTime verifiedAt;
    private LocalDateTime cancelledAt;
    private UUID cancelledBy;
    private String cancelReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<TestResultItemResponse> items = new ArrayList<>();
    private List<TestResultHistoryResponse> history = new ArrayList<>();
}
