package com.example.HospitalBE.patient.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.patient.dto.PatientRegisterRequest;
import com.example.HospitalBE.patient.service.PatientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> registerPatient(@Valid @ModelAttribute PatientRegisterRequest request) {
        patientService.registerPatient(request);
        return ApiResponse.success(200, "Patient registered successfully", null);
    }
}
