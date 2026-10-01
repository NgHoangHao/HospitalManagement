package com.example.HospitalBE.doctor.dto.response;

import com.example.HospitalBE.model.enums.user.Gender;
import com.example.HospitalBE.model.enums.user.UserStatus;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class DoctorResponse {
    private UUID doctorId;
    private String fullName;
    private String email;
    private String phone;
    private LocalDateTime dateOfBirth;
    private Gender gender;
    private String address;
    private String avatar;
    private UserStatus status;
    private String specialty;
    private String licenseNumber;
    private Integer experienceYears;
    private Integer monthlyTargetHours;
    private UUID departmentId;
    private String departmentName;
}
