package com.example.HospitalBE.doctor.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @PostMapping( value = "/",consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createDoctor(@Valid @ModelAttribute DoctorCreateRequest request) {
        doctorService.createDoctor(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor created successfully", null);
    }
}
