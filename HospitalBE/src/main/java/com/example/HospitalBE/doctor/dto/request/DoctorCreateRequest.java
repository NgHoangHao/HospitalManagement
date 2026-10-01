package com.example.HospitalBE.doctor.dto.request;

import com.example.HospitalBE.model.enums.user.Gender;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;

@Data
public class DoctorCreateRequest {

    @NotNull(message = "fullName must not be null")
    private String fullName;

    @NotNull(message = "email must not be null")
    private String email;

    @NotNull(message = "phone must not be null")
    private String phone;

    @NotNull(message = "dateOfBirth must not be null")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime dateOfBirth;

    @NotNull(message = "gender must not be null")
    private Gender gender;

    @NotNull(message = "address must not be null")
    private String address;

    @NotNull(message = "specialty must not be null")
    private String specialty;

    @NotNull(message = "licenseNumber must not be null")
    private String licenseNumber;

    @NotNull(message = "experienceYears must not be null")
    private Integer experienceYears;

    @NotNull(message = "monthlyTargetHours must not be null")
    private Integer monthlyTargetHours;

    @NotNull(message = "departmentId must not be null")
    private UUID departmentId;

    @NotNull(message = "avatar must not be null")
    private MultipartFile avatar;
}

