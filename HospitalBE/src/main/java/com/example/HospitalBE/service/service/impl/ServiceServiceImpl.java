package com.example.HospitalBE.service.service.impl;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.service.dto.request.CreateServiceRequest;
import com.example.HospitalBE.service.dto.request.UpdateServiceRequest;
import com.example.HospitalBE.service.dto.response.ServiceResponse;
import com.example.HospitalBE.service.entity.Service;
import com.example.HospitalBE.service.mapper.ServiceMapper;
import com.example.HospitalBE.service.repository.ServiceRepository;
import com.example.HospitalBE.service.service.ServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class ServiceServiceImpl implements ServiceService {

    private final ServiceRepository serviceRepository;
    private final DepartmentRepository departmentRepository;
    private final ServiceMapper serviceMapper;

    @Override
    @Transactional
    public ApiResponse<ServiceResponse> createService(CreateServiceRequest request) {
        Department department = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        String serviceName = request.serviceName() != null ? request.serviceName().trim() : "";

        boolean exists = serviceRepository.existsByServiceNameIgnoreCaseAndDepartment_DepartmentId(
                serviceName, request.departmentId()
        );
        if (exists) {
            throw new AppException(ErrorCode.SERVICE_ALREADY_EXISTED);
        }

        Service service = Service.builder()
                .serviceName(serviceName)
                .department(department)
                .description(request.description())
                .price(request.price())
                .isActive(request.isActive() != null ? request.isActive() : true)
                .build();

        service = serviceRepository.save(service);
        return ApiResponse.success(201, "Service created successfully", serviceMapper.toResponse(service));
    }

    @Override
    @Transactional
    public ApiResponse<ServiceResponse> updateService(UUID serviceId, UpdateServiceRequest request) {
        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));

        Department department = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));

        String serviceName = request.serviceName() != null ? request.serviceName().trim() : "";

        boolean exists = serviceRepository.existsByServiceNameIgnoreCaseAndDepartment_DepartmentIdAndServiceIdNot(
                serviceName, request.departmentId(), serviceId
        );
        if (exists) {
            throw new AppException(ErrorCode.SERVICE_ALREADY_EXISTED);
        }

        service.setServiceName(serviceName);
        service.setDepartment(department);
        service.setDescription(request.description());
        service.setPrice(request.price());
        if (request.isActive() != null) {
            service.setIsActive(request.isActive());
        }

        service = serviceRepository.save(service);
        return ApiResponse.success(200, "Service updated successfully", serviceMapper.toResponse(service));
    }

    @Override
    @Transactional
    public ApiResponse<Object> deleteService(UUID serviceId) {
        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));

        serviceRepository.delete(service);
        return ApiResponse.success(200, "Service deleted successfully", null);
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<ServiceResponse> getServiceById(UUID serviceId) {
        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));

        return ApiResponse.success(200, "Service fetched successfully", serviceMapper.toResponse(service));
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<ServiceResponse>> getAllServices(UUID departmentId, Boolean isActive) {
        List<Service> services;

        if (departmentId != null && isActive != null) {
            services = serviceRepository.findByDepartment_DepartmentIdAndIsActive(departmentId, isActive);
        } else if (departmentId != null) {
            services = serviceRepository.findByDepartment_DepartmentId(departmentId);
        } else if (isActive != null) {
            services = serviceRepository.findByIsActive(isActive);
        } else {
            services = serviceRepository.findAll();
        }

        return ApiResponse.success(200, "Services fetched successfully", serviceMapper.toResponseList(services));
    }

    @Override
    @Transactional
    public ApiResponse<Object> updateServiceStatus(UUID serviceId, Boolean isActive) {
        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));

        service.setIsActive(isActive);
        serviceRepository.save(service);

        return ApiResponse.success(200, "Service status updated successfully", null);
    }
}