package com.example.HospitalBE.medicalrecord.dto.response;

import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
public class ResultResponse {
    private UUID testResultId;
    private UUID medicalRecordId;
    private String recordCode;
    private String testType;
    private String testName;
    private LocalDateTime testDate;
    private String unit;
    private String normalRange;
    private String interpretation;
    private String testResultUrl;
    private String result;
    private TestStatus status;
    private List<TestResultItemResponse> items = new ArrayList<>();
}
