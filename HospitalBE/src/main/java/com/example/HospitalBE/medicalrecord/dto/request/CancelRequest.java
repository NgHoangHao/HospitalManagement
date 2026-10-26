package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class CancelRequest {

    @NotBlank(message = "Cancel reason must not be blank")
    @Size(max = 500, message = "Cancel reason must not exceed 500 characters")
    private String reason;
}
