package com.example.HospitalBE.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SetPasswordRequest {
    @NotBlank
    private String token;
    
    @NotBlank
    private String newPassword;
    
    @NotBlank
    private String confirmPassword;
}
