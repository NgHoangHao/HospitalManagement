package com.example.HospitalBE.patient.dto.response;

import com.example.HospitalBE.user.enums.Gender;
import lombok.Data;

import java.time.LocalDate;


@Data
public class InfoResponse {

    private String fullName;

    private LocalDate dateOfBirth;

    private Gender gender;

    private String address;

    private String citizenId;

}
