package com.example.HospitalBE.doctor.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.dto.request.DoctorUpdateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.doctor.dto.response.DoctorScheduleResponse;
import com.example.HospitalBE.doctor.service.DoctorService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;


@RestController
@RequestMapping("/api/v1/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;
    private final UserRepository userRepository;

    @PreAuthorize("hasRole('ADMIN')")
    private void checkAdminRole() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        boolean isAdmin = user.getRoles().stream().anyMatch(r -> "ADMIN".equals(r.getRoleName()));
        if (!isAdmin) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping( consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createDoctor(@Valid @ModelAttribute DoctorCreateRequest request) {
        doctorService.createDoctor(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor created successfully", null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ApiResponse<List<DoctorResponse>> getAllDoctors() {
        return ApiResponse.success(HttpStatus.OK.value(), "Success", doctorService.getAllDoctors());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{doctorId}")
    public ApiResponse<DoctorResponse> getDoctorById(@PathVariable UUID doctorId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Success", doctorService.getDoctorById(doctorId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping(value = "/{doctorId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<DoctorResponse> updateDoctor(@PathVariable UUID doctorId, @Valid @ModelAttribute DoctorUpdateRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor updated successfully", doctorService.updateDoctor(doctorId, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{doctorId}")
    public ApiResponse<Void> deleteDoctor(@PathVariable UUID doctorId) {
        doctorService.deleteDoctor(doctorId);
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor deactivated successfully", null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @RequestMapping(value = "/{doctorId}/activate", method = {RequestMethod.PATCH, RequestMethod.PUT})
    public ApiResponse<Void> activateDoctor(@PathVariable UUID doctorId) {
        doctorService.activateDoctor(doctorId);
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor activated successfully", null);
    }

    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/schedule")
    public ApiResponse<List<DoctorScheduleResponse>> getDoctorSchedule(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        // Default to current month if not specified
        if (from == null) {
            from = YearMonth.now().atDay(1);
        }
        if (to == null) {
            to = YearMonth.now().atEndOfMonth();
        }
        String email = jwt.getSubject();
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorService.getScheduleByDoctor(email, from, to));
    }

    @PreAuthorize("hasRole('ADMIN')")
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
