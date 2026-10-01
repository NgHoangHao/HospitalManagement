package com.example.HospitalBE.doctor.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.dto.request.DoctorUpdateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/doctor")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @PostMapping( consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createDoctor(@Valid @ModelAttribute DoctorCreateRequest request) {
        doctorService.createDoctor(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor created successfully", null);
    }

    @GetMapping
    public ApiResponse<List<DoctorResponse>> getAllDoctors() {
        return ApiResponse.success(HttpStatus.OK.value(), "Success", doctorService.getAllDoctors());
    }

    @GetMapping("/{doctorId}")
    public ApiResponse<DoctorResponse> getDoctorById(@PathVariable UUID doctorId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Success", doctorService.getDoctorById(doctorId));
    }

    @PutMapping(value = "/{doctorId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<DoctorResponse> updateDoctor(@PathVariable UUID doctorId, @Valid @ModelAttribute DoctorUpdateRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor updated successfully", doctorService.updateDoctor(doctorId, request));
    }

    @DeleteMapping("/{doctorId}")
    public ApiResponse<Void> deleteDoctor(@PathVariable UUID doctorId) {
        doctorService.deleteDoctor(doctorId);
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor deactivated successfully", null);
    }
}
