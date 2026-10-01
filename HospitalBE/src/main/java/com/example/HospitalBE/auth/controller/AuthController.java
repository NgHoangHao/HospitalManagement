package com.example.HospitalBE.auth.controller;

import com.example.HospitalBE.auth.dto.AuthResponse;
import com.example.HospitalBE.auth.dto.LoginRequest;
import com.example.HospitalBE.auth.dto.OtpCheckRequest;
import com.example.HospitalBE.auth.dto.RefreshTokenRequest;
import com.example.HospitalBE.auth.service.AuthService;
import com.example.HospitalBE.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<String> login(@Valid @RequestBody LoginRequest request) {
        authService.loginAndSendOtp(request);
        return ApiResponse.success(200, "OTP has been sent to your email.", null);
    }

    @PostMapping("/verify-otp")
    public ApiResponse<AuthResponse> verifyOtp(@Valid @RequestBody OtpCheckRequest request) {
        AuthResponse response = authService.verifyOtp(request);
        return ApiResponse.success(200, "Login successful", response);
    }

    @PostMapping("/refresh-token")
    public ApiResponse<AuthResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        AuthResponse response = authService.refreshToken(request);
        return ApiResponse.success(200, "Token refreshed successfully", response);
    }
}

