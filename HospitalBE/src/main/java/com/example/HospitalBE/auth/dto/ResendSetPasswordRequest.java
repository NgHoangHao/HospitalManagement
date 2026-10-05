package com.example.HospitalBE.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ResendSetPasswordRequest {
    @NotBlank
    @Email
    private String email;
}
