package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class TestResultUpdateRequest {

    /**
     * Used to record who changed the draft before it was verified.
     */
    @NotNull(message = "Medical record id is required")
    private UUID medicalRecordId;

    @Size(max = 50, message = "Test type must not exceed 50 characters")
    private String testType;

    @Size(max = 255, message = "Test name must not exceed 255 characters")
    private String testName;

    private LocalDateTime testDate;

    @Size(max = 1000, message = "Interpretation must not exceed 1000 characters")
    private String interpretation;

    @NotEmpty(message = "At least one test result item is required")
    @Valid
    private List<TestResultItemRequest> items;

    @Size(max = 500, message = "Reason must not exceed 500 characters")
    private String reason;
}
