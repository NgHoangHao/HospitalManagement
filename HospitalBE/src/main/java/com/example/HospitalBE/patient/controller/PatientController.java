package com.example.HospitalBE.patient.controller;

import com.example.HospitalBE.auth.dto.AuthResponse;
import com.example.HospitalBE.auth.dto.OtpCheckRequest;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.patient.dto.request.PatientRegisterRequest;
import com.example.HospitalBE.patient.dto.request.RegisterRequest;
import com.example.HospitalBE.patient.dto.response.InfoResponse;
import com.example.HospitalBE.patient.dto.response.PatientResponse;
import com.example.HospitalBE.patient.service.PatientService;
import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;

    @PostMapping("/register")
    public ApiResponse<Void>  registerAfterVerify(@Valid @RequestBody PatientRegisterRequest request) {
        patientService.registerAfterVerify(request);
        return ApiResponse.success(200, "Patient registered successfully", null);
    }

    @PostMapping()
    public ApiResponse<Void> register (@Valid @RequestBody RegisterRequest request) throws MessagingException {
        patientService.register(request);
        return ApiResponse.success(200, "Patient registered successfully.OTP has been sent to your email.", null);
    }
    @PostMapping(value = "/verify-citizen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<InfoResponse> verifyCitizenImage(MultipartFile idCardImage) {
        InfoResponse response = patientService.verifyCitizenImage(idCardImage);
        return ApiResponse.success(200, "Get citizen information successfully", response);
    }
    @PostMapping("/verify-otp")
    public ApiResponse<Void> verifyOtp(@Valid @RequestBody OtpCheckRequest request) {
        patientService.verifyRegisterOTP(request);
        return ApiResponse.success(200, "Verify OTP successful", null);
    }
    @PostMapping("/page")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','CASHIER','DEPARTMENT_MANAGER')")
    public ApiResponse<PageResponse<PatientResponse>> getListPatient(
            @RequestBody PageRequest request) {
        PageResponse<PatientResponse> responses = patientService.getListPatient(request);
        return ApiResponse.success(200, "Get list patient successfully", responses);
    }

    @PostMapping("/page-by-doctor")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public ApiResponse<PageResponse<PatientResponse>> getListPatientByDoctor(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody PageRequest request) {
        UUID doctorId = UUID.fromString(jwt.getClaimAsString("userId"));
        PageResponse<PatientResponse> responses = patientService.getListPatientByDoctor(request,doctorId);
        return ApiResponse.success(200, "Get list patient successfully", responses);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','CASHIER','DEPARTMENT_MANAGER','PATIENT')")
    public ApiResponse<PatientResponse> getPatientById(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt,
            org.springframework.security.core.Authentication authentication) {
        boolean isStaff = authentication != null && authentication.getAuthorities().stream()
                .map(org.springframework.security.core.GrantedAuthority::getAuthority)
                .anyMatch(auth -> "ROLE_ADMIN".equals(auth)
                        || "ROLE_DOCTOR".equals(auth)
                        || "ROLE_CASHIER".equals(auth)
                        || "ROLE_DEPARTMENT_MANAGER".equals(auth));
        if (!isStaff) {
            UUID callerId = jwt != null && jwt.getClaimAsString("userId") != null
                    ? UUID.fromString(jwt.getClaimAsString("userId"))
                    : null;
            if (!id.equals(callerId)) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }
        }
        PatientResponse response = patientService.getPatientById(id);
        return ApiResponse.success(200, "Get patient successfully", response);
    }
}
