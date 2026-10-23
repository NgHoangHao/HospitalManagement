package com.example.HospitalBE.patient.dto.response;


import com.example.HospitalBE.user.enums.Gender;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class PatientResponse {

    private UUID userId;

    private String fullName;

    private String email;

    private String phone;

    private LocalDate dateOfBirth;

    private Gender gender;

    private String address;

    private String avatarUrl;

    private String createdAt;

    private String citizenId;

    private double bloodSugar;

    private double weight;

    private double temperature;

    private String doctorName;

    private String location;

    private String status;

}
