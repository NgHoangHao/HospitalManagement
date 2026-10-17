package com.example.HospitalBE.service.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ServiceResponse(
        UUID serviceId,
        UUID departmentId,
        String departmentName,
        String serviceName,
        String description,
        BigDecimal price,
        Boolean isActive,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
