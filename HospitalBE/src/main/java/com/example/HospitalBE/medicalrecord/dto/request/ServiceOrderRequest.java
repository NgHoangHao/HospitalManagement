package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.UUID;

/** One service the doctor orders during a visit. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class ServiceOrderRequest {

    @NotNull(message = "Service id is required")
    private UUID serviceId;

    @Size(max = 1000, message = "Clinical reason must not exceed 1000 characters")
    private String clinicalReason;

    @Size(max = 1000, message = "Instructions must not exceed 1000 characters")
    private String instructions;

    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;
}
