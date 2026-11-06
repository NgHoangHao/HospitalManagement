package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class TestResultCreateRequest {

    @NotNull(message = "Medical record id is required")
    private UUID medicalRecordId;

    @Size(max = 50, message = "Test type must not exceed 50 characters")
    private String testType;

    @NotBlank(message = "Test name must not be blank")
    @Size(max = 255, message = "Test name must not exceed 255 characters")
    private String testName;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime testDate;

    @Size(max = 1000, message = "Interpretation must not exceed 1000 characters")
    private String interpretation;

    @NotNull(message = "Image must not be null")
    private MultipartFile image;

    /**
     * Status is server controlled: a new test result always starts as DRAFT.
     */
    @NotEmpty(message = "At least one test result item is required")
    @Valid
    private List<TestResultItemRequest> items;
}
