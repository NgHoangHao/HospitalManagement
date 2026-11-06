package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.example.HospitalBE.medicalrecord.enums.TestResultItemFlag;
import lombok.Data;

import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class TestResultItemResponse {
    private UUID itemId;
    private String name;
    private String value;
    private String unit;
    private String referenceRange;
    private TestResultItemFlag flag;
    private Integer displayOrder;
}
