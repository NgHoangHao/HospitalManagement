package com.example.HospitalBE.user.dto.response;

import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.user.enums.Gender;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "roles")
@JsonSubTypes({
        @JsonSubTypes.Type(value = GetMeResponse.PatientResponse.class,           name = "PATIENT"),
        @JsonSubTypes.Type(value = GetMeResponse.DoctorResponse.class,            name = "DOCTOR"),
        @JsonSubTypes.Type(value = GetMeResponse.CashierResponse.class,           name = "CASHIER"),
        @JsonSubTypes.Type(value = GetMeResponse.AdminResponse.class,             name = "ADMIN"),
        @JsonSubTypes.Type(value = GetMeResponse.DepartmentManagerResponse.class, name = "DEPARTMENTMANAGER"),
})
public sealed interface GetMeResponse
        permits GetMeResponse.PatientResponse,
                GetMeResponse.DoctorResponse,
                GetMeResponse.CashierResponse,
                GetMeResponse.AdminResponse,
                GetMeResponse.DepartmentManagerResponse {


    record PatientResponse(
            UUID         userId,
            String       fullName,
            String       email,
            String       phone,
            LocalDateTime dateOfBirth,
            Gender       gender,
            String       address,
            String       avatar,
            String       bloodType,
            String       citizenId,
            Double       bloodSugar,
            Double       weight,
            Double       temperature,
            List<String>   roles
    ) implements GetMeResponse {}


    record DoctorResponse(
            UUID         userId,
            String       fullName,
            String       email,
            String       phone,
            LocalDateTime dateOfBirth,
            Gender       gender,
            String       address,
            String       avatar,
            String       specialty,
            String       licenseNumber,
            Integer      experienceYears,
            Integer      monthlyTargetHours,
            List<String>   roles
    ) implements GetMeResponse {}


    record CashierResponse(
            UUID         userId,
            String       fullName,
            String       email,
            String       phone,
            LocalDateTime dateOfBirth,
            Gender       gender,
            String       address,
            String       avatar,
            String       employeeCode,
            List<String>   roles
    ) implements GetMeResponse {}


    record AdminResponse(
            UUID         userId,
            String       fullName,
            String       email,
            String       phone,
            LocalDateTime dateOfBirth,
            Gender       gender,
            String       address,
            String       avatar,
            List<String>   roles
    ) implements GetMeResponse {}


    record DepartmentManagerResponse(
            UUID         userId,
            String       fullName,
            String       email,
            String       phone,
            LocalDateTime dateOfBirth,
            Gender       gender,
            String       address,
            String       avatar,
            String       specialty,
            String       employeeCode,
            UUID         departmentId,
            String       departmentName,
            List<String>   roles
    ) implements GetMeResponse {}
}
