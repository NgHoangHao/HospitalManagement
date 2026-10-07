package com.example.HospitalBE.user.dto.resquest;

import com.example.HospitalBE.user.enums.Gender;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@Data
public class UpdateProfileRequest {

    @NotNull(message = "fullName must not be null")
    private String fullName;

    @NotNull(message = "phone must not be null")
    private String phone;

    @NotNull(message = "dateOfBirth must not be null")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime dateOfBirth;

    @NotNull(message = "gender must not be null")
    private Gender gender;

    @NotNull(message = "address must not be null")
    private String address;

    private MultipartFile avatar;
}
