package com.example.HospitalBE.patient.mapper;

import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.patient.dto.PatientRegisterRequest;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.Gender;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface PatientMapper {

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "password", ignore = true)
    User toUser(PatientRegisterRequest request);

    @Mapping(target = "fullName", source = "fullName")
    @Mapping(target = "address", source = "address")
    @Mapping(target = "gender", source = "gender")
    @Mapping(target = "dateOfBirth", source = "dateOfBirth")
    @Mapping(target = "password", source = "password")
    @Mapping(target = "status", source = "status")
    void updateUserInfo(@MappingTarget User user, String fullName, String address, Gender gender, java.time.LocalDateTime dateOfBirth, String password, UserStatus status);
}
