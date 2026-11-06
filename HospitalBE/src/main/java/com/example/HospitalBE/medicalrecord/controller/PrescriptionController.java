package com.example.HospitalBE.medicalrecord.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.medicalrecord.dto.request.PrescriptionRequest;
import com.example.HospitalBE.medicalrecord.dto.response.PrescriptionResponse;
import com.example.HospitalBE.medicalrecord.service.PrescriptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/prescriptions")
@RequiredArgsConstructor
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping
    public ApiResponse<PrescriptionResponse> create(@Valid @RequestBody PrescriptionRequest request) {
        return ApiResponse.success(HttpStatus.CREATED.value(), "Prescription created successfully",
                prescriptionService.create(request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','PATIENT')")
    @GetMapping("/{id}")
    public ApiResponse<PrescriptionResponse> getById(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Prescription fetched successfully",
                prescriptionService.getById(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','PATIENT')")
    @GetMapping("/record/{medicalId}")
    public ApiResponse<PrescriptionResponse> getByRecord(@PathVariable UUID medicalId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Prescription fetched successfully",
                prescriptionService.getByRecordId(medicalId));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<PrescriptionResponse> update(@PathVariable UUID id,
                                                    @Valid @RequestBody PrescriptionRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Prescription updated successfully",
                prescriptionService.update(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        prescriptionService.delete(id);
        return ApiResponse.success(HttpStatus.OK.value(), "Prescription deleted successfully", null);
    }
}
