package com.example.HospitalBE.department.dto.response;

import com.example.HospitalBE.department.enums.DepartmentStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record DepartmentResponse(
        UUID departmentId,
        String departmentName,
        String description,
        DepartmentStatus status,
        String imageUrl,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
