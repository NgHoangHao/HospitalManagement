package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.example.HospitalBE.medicalrecord.enums.TestResultItemFlag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class TestResultItemRequest {

    @NotBlank(message = "Item name must not be blank")
    @Size(max = 100, message = "Item name must not exceed 100 characters")
    private String name;

    @Size(max = 100, message = "Item value must not exceed 100 characters")
    private String value;

    @Size(max = 50, message = "Item unit must not exceed 50 characters")
    private String unit;

    @Size(max = 100, message = "Reference range must not exceed 100 characters")
    private String referenceRange;

    private TestResultItemFlag flag;
}
