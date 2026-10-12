package com.example.HospitalBE.department.service;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.dto.request.DepartmentRequest;
import com.example.HospitalBE.department.dto.response.DepartmentResponse;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface DepartmentService {
    ApiResponse<Object> createDepartment(DepartmentRequest request);
    ApiResponse<Object> updateDepartment(UUID departmentId, DepartmentRequest request);
    ApiResponse<Object> deleteDepartment(UUID departmentId);
    ApiResponse<List<DepartmentResponse>> getAllDepartments();
    ApiResponse<DepartmentResponse> getDepartmentById(UUID departmentId);
    ApiResponse<Object> updateDepartmentStatus(UUID departmentId, DepartmentStatus status);
}
