package com.example.HospitalBE.auth.controller;

import com.example.HospitalBE.auth.dto.*;
import com.example.HospitalBE.auth.service.AuthService;
import com.example.HospitalBE.common.response.ApiResponse;
import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<String> login(@Valid @RequestBody LoginRequest request) throws MessagingException {
        authService.loginAndSendOtp(request);
        return ApiResponse.success(200, "OTP has been sent to your email.", null);
    }

    @PostMapping("/verify-otp")
    public ApiResponse<AuthResponse> verifyOtp(@Valid @RequestBody OtpCheckRequest request) {
        AuthResponse response = authService.verifyOtp(request);
        return ApiResponse.success(200, "Login successful", response);
    }

    @PostMapping("/google-login")
    public ApiResponse<AuthResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest request) {
        AuthResponse response = authService.loginWithGoogle(request);
        return ApiResponse.success(200, "Login successful", response);
    }

    @PostMapping("/refresh-token")
    public ApiResponse<AuthResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        AuthResponse response = authService.refreshToken(request);
        return ApiResponse.success(200, "Token refreshed successfully", response);
    }

    @PostMapping("/set-password")
    public ApiResponse<Void> setPassword(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody SetPasswordRequest request) {
        String email = jwt.getSubject();
        authService.setPassword(request,email);
        return ApiResponse.success(200, "Password set successfully.", null);
    }

    @PostMapping("/resend-set-password")
    public ApiResponse<Void> resendSetPassword(@Valid @RequestBody ResendSetPasswordRequest request) {
        authService.resendSetPassword(request);
        return ApiResponse.success(200, "Setup password email sent", null);
    }
    @PostMapping("/resend-otp")
    public ApiResponse<Void> resendOTP (
            @Valid @RequestBody ResendOtpRequest request
    ) throws MessagingException {
        authService.resendOTP(request);
        return ApiResponse.success(200, "New OTP has been sent to your email.", null);
    }


    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestHeader("Authorization") String authHeader) {
        authService.logout(authHeader);
        return ApiResponse.success(200, "Logout successful", null);
    }

    @PostMapping("/resend-forgototp")
    public ApiResponse<Void> resendOTPForForgot (
            @Valid @RequestBody ResendOtpRequest request
    ) throws MessagingException{
        authService.resendOTPForForgot(request);
        return ApiResponse.success(200, "New OTP has been sent to your email.", null);
    }

    @PostMapping("/verify-forgototp")
    public ApiResponse<Void> verifyOtpForForgot(@Valid @RequestBody OtpCheckRequest request) {
        authService.verifyForgotOTP(request);
        return ApiResponse.success(200, "Verify OTP successful", null);
    }

    @PostMapping("/forgot-password")
    public ApiResponse<Void> updatePasswordForForgot(@Valid @RequestBody ForgotPassRequest request) {
        authService.updatePasswordForForgot(request);
        return ApiResponse.success(200, "Update password successfully", null);
    }
}

