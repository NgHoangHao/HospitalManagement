package com.example.HospitalBE.patient.mapper;

import com.example.HospitalBE.patient.dto.request.RegisterRequest;
import com.example.HospitalBE.patient.dto.response.InfoResponse;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.Gender;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import java.time.LocalDate;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface PatientMapper {

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "status", constant = "INACTIVE")
    User toUser(RegisterRequest request);

    @Mapping(target = "fullName", source = "fullName")
    @Mapping(target = "address", source = "address")
    @Mapping(target = "gender", source = "gender")
    @Mapping(target = "dateOfBirth", source = "dateOfBirth")
    @Mapping(target = "status", constant = "ACTIVE")
    void updateUserInfo(@MappingTarget User user, String fullName, String address, Gender gender,LocalDate dateOfBirth);

    @Mapping(target = "citizenId", source = "citizenId")
    @Mapping(target = "fullName", source = "fullName")
    @Mapping(target = "address", source = "address")
    @Mapping(target = "gender", source = "gender")
    @Mapping(target = "dateOfBirth", source = "dateOfBirth")
    InfoResponse toInfoResponse(String citizenId, String fullName, String address, Gender gender, LocalDate dateOfBirth);
}
