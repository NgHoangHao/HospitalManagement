package com.example.HospitalBE.user.dto.response;

import com.example.HospitalBE.model.enums.user.Gender;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import java.time.LocalDateTime;
import java.util.UUID;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "role")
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
            String       healthInsuranceCode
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
            Integer      monthlyTargetHours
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
            String       employeeCode
    ) implements GetMeResponse {}


    record AdminResponse(
            UUID         userId,
            String       fullName,
            String       email,
            String       phone,
            LocalDateTime dateOfBirth,
            Gender       gender,
            String       address,
            String       avatar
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
            String       employeeCode
    ) implements GetMeResponse {}
}
