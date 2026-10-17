package com.example.HospitalBE.service.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public record UpdateServiceRequest(
        @NotBlank(message = "Service name is required")
        String serviceName,

        @NotNull(message = "Department ID is required")
        UUID departmentId,

        String description,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = true, message = "Price must be greater than or equal to 0")
        BigDecimal price,

        Boolean isActive
) {
}
