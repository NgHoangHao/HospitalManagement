package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Body for the service-request lifecycle actions. Only the fields that make sense
 * for a given action are used; the others stay null.
 */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class ServiceActionRequest {

    @Size(max = 2000, message = "Completion notes must not exceed 2000 characters")
    private String completionNotes;

    /** Required when the action is a cancellation. */
    @Size(max = 500, message = "Reason must not exceed 500 characters")
    private String reason;

    /** Test type for lab services, e.g. CBC or GLUCOSE. */
    @Size(max = 50, message = "Test type must not exceed 50 characters")
    private String testType;

    /** Test name shown on the result. */
    @Size(max = 255, message = "Test name must not exceed 255 characters")
    private String testName;

    @Size(max = 1000, message = "Interpretation must not exceed 1000 characters")
    private String interpretation;

    public boolean hasReason() {
        return reason != null && !reason.isBlank();
    }

    public boolean hasTestResult() {
        return testName != null && !testName.isBlank();
    }
}
