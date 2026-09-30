package com.example.HospitalBE.department.service.impl;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.dto.request.DepartmentRequest;
import com.example.HospitalBE.department.dto.response.DepartmentResponse;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import com.example.HospitalBE.department.mapper.DepartmentMapper;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.department.service.DepartmentService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class DepartmentServiceImpl implements DepartmentService {
    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper departmentMapper;

    public DepartmentServiceImpl(DepartmentRepository departmentRepository, DepartmentMapper departmentMapper) {
        this.departmentRepository = departmentRepository;
        this.departmentMapper = departmentMapper;
    }

    @Override
    public ApiResponse<Object> createDepartment(DepartmentRequest request) {
        boolean isExistedDepartment = departmentRepository.existsByDepartmentNameContainingIgnoreCase(request.departmentName());
        if (isExistedDepartment) {
            throw new AppException(ErrorCode.DEPARTMENT_ALREADY_EXISTED);
        }
        Department newDepartment = departmentMapper.toDepartment(request);
        departmentRepository.save(newDepartment);
        return ApiResponse.success(201, "Department created successfully", null);
    }

    @Override
    public ApiResponse<Object> updateDepartment(UUID departmentId, DepartmentRequest request) {
        Department department = departmentRepository.findById(departmentId).orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        department.setDepartmentName(request.departmentName());
        department.setDescription(request.description());
        department.setStatus(request.status());
        departmentRepository.save(department);
        return ApiResponse.success(200, "Department updated successfully", null);
    }

    @Override
    public ApiResponse<Object> deleteDepartment(UUID departmentId) {
        Department department = departmentRepository.findById(departmentId).orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        departmentRepository.delete(department);
        return ApiResponse.success(200, "Department deleted successfully", null);
    }

    @Override
    public ApiResponse<List<DepartmentResponse>> getAllDepartments() {
        List<Department> departments = departmentRepository.findAll();
        List<DepartmentResponse> listResponse = departments.stream().map(departmentMapper::toDepartmentResponse).toList();

        return ApiResponse.success(200, "All departments fetched successfully", listResponse);
    }

    @Override
    public ApiResponse<DepartmentResponse> getDepartmentById(UUID departmentId) {
        Department department = departmentRepository.findById(departmentId).orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        DepartmentResponse response = departmentMapper.toDepartmentResponse(department);
        return ApiResponse.success(200, "Department fetched successfully", response);
    }

    @Override
    public ApiResponse<Object> updateDepartmentStatus(UUID departmentId, DepartmentStatus status) {
        Department department = departmentRepository.findById(departmentId).orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        department.setStatus(status);
        departmentRepository.save(department);
        return ApiResponse.success(200, "Department status updated successfully", null);
    }
}
