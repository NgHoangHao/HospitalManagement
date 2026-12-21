package com.example.HospitalBE.user.dto.response;

import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserListItemResponse {
    private UUID userId;
    private String fullName;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private Gender gender;
    private String address;
    private String avatar;
    private UserStatus status;
    private List<String> roles;
    private String primaryRole;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Role-specific metadata (nullable depending on role)
    private String departmentName;
    private String specialty;
    private String licenseNumber;
    private Integer experienceYears;
    private Integer monthlyTargetHours;
    private String employeeCode;
    private String citizenId;
}
