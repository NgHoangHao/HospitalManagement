package com.example.HospitalBE.service.service;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.service.dto.request.CreateServiceRequest;
import com.example.HospitalBE.service.dto.request.UpdateServiceRequest;
import com.example.HospitalBE.service.dto.response.ServiceResponse;

import java.util.List;
import java.util.UUID;

public interface ServiceService {
    ApiResponse<ServiceResponse> createService(CreateServiceRequest request);

    ApiResponse<ServiceResponse> updateService(UUID serviceId, UpdateServiceRequest request);

    ApiResponse<Object> deleteService(UUID serviceId);

    ApiResponse<ServiceResponse> getServiceById(UUID serviceId);

    ApiResponse<List<ServiceResponse>> getAllServices(UUID departmentId, Boolean isActive);

    ApiResponse<Object> updateServiceStatus(UUID serviceId, Boolean isActive);
}
