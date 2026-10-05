package com.example.HospitalBE.doctor.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.dto.request.DoctorUpdateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.doctor.service.DoctorService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.UUID;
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
    private final UserRepository userRepository;

    private void checkAdminRole() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        boolean isAdmin = user.getRoles().stream().anyMatch(r -> "ADMIN".equals(r.getRoleName()));
        if (!isAdmin) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
    }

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

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Object> importDoctors(@RequestParam("file") MultipartFile file) {
        // checkAdminRole();
        List<String> errors = doctorService.importDoctorsFromExcel(file);
        if (!errors.isEmpty()) {
            return new ApiResponse<>(false, HttpStatus.BAD_REQUEST.value(), "Excel validation failed", errors, java.time.LocalDateTime.now());
        }
        return ApiResponse.success(HttpStatus.OK.value(), "Doctors imported successfully", null);
    }
}
