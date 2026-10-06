package com.example.HospitalBE.department_manager.dto.request;

import com.example.HospitalBE.model.enums.user.Gender;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class DepartmentManagerCreateRequest {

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

    @NotNull(message = "employeeCode must not be null")
    private String employeeCode;

    @NotNull(message = "departmentId must not be null")
    private UUID departmentId;

    @NotNull(message = "avatar must not be null")
    private MultipartFile avatar;

    private String avatarUrl;

    private String departmentName;
}
