package com.example.HospitalBE.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GoogleLoginRequest {
    @NotBlank(message = "Firebase ID token is required")
    private String idToken;
}

