package com.example.HospitalBE.doctor.dto.request;

import com.example.HospitalBE.user.enums.Gender;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class DoctorImportRequest {
    private String fullName;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private Gender gender;
    private String address;
    private String specialty;
    private String licenseNumber;
    private Integer experienceYears;
    private Integer monthlyTargetHours;
    private String departmentName;
}
