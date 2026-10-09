package com.example.HospitalBE.patient.dto.request;

import com.example.HospitalBE.user.enums.Gender;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

@Data
public class PatientRegisterRequest {

    @NotBlank(message = "Email must not be blank")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Full name must not be blank")
    private String fullName;

    @NotNull(message = "Birth must not be blank")
    private LocalDate dateOfBirth;

    @NotNull(message = "Gender must not be null")
    private Gender gender;

    @NotBlank(message = "Address must not be blank")
    private String address;

    @NotBlank(message = "Citizen id must not be blank")
    private String citizenId;
}
