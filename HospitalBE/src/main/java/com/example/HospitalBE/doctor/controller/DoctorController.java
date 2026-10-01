package com.example.HospitalBE.doctor.controller;

import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @PostMapping("/")
    public ResponseEntity<Void> createDoctor(@Valid @ModelAttribute DoctorCreateRequest request) {
        doctorService.createDoctor(request);
        return ResponseEntity.ok().build();
    }
}
