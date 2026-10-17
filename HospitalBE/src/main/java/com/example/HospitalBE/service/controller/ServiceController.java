package com.example.HospitalBE.service.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.service.dto.request.CreateServiceRequest;
import com.example.HospitalBE.service.dto.request.UpdateServiceRequest;
import com.example.HospitalBE.service.dto.response.ServiceResponse;
import com.example.HospitalBE.service.service.ServiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/services")
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceService serviceService;

    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'CASHIER', 'DEPARTMENT-MANAGER')")
    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<ServiceResponse>>> getAllServices(
            @RequestParam(value = "departmentId", required = false) UUID departmentId,
            @RequestParam(value = "isActive", required = false) Boolean isActive
    ) {
        return ResponseEntity.ok(serviceService.getAllServices(departmentId, isActive));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'CASHIER', 'DEPARTMENT-MANAGER')")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ServiceResponse>> getServiceById(@PathVariable("id") UUID serviceId) {
        return ResponseEntity.ok(serviceService.getServiceById(serviceId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<ApiResponse<ServiceResponse>> createService(@Valid @RequestBody CreateServiceRequest request) {
        return ResponseEntity.ok(serviceService.createService(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ServiceResponse>> updateService(
            @PathVariable("id") UUID serviceId,
            @Valid @RequestBody UpdateServiceRequest request
    ) {
        return ResponseEntity.ok(serviceService.updateService(serviceId, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteService(@PathVariable("id") UUID serviceId) {
        return ResponseEntity.ok(serviceService.deleteService(serviceId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Object>> updateServiceStatus(
            @PathVariable("id") UUID serviceId,
            @RequestParam("isActive") Boolean isActive
    ) {
        return ResponseEntity.ok(serviceService.updateServiceStatus(serviceId, isActive));
    }
}
