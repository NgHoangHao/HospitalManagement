package com.example.HospitalBE.department.dto.request;

import com.example.HospitalBE.department.enums.DepartmentStatus;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.multipart.MultipartFile;

public record DepartmentRequest (
        @NotBlank
        String departmentName,
        String description,
        DepartmentStatus status,
        MultipartFile image
) {
}
