package com.example.HospitalBE.doctor.mapper;

import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.user.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DoctorMapper {

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "password", constant = "12345678")
    @Mapping(target = "status", constant = "ACTIVE")
    @Mapping(target = "avatar", ignore = true)
    @Mapping(target = "roles", ignore = true)
    User toUser(DoctorCreateRequest request);

    @Mapping(target = "user", ignore = true)
    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "department", ignore = true)
    @Mapping(target = "appointments", ignore = true)
    Doctor toDoctor(DoctorCreateRequest request);

    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "fullName", source = "doctor.user.fullName")
    @Mapping(target = "email", source = "doctor.user.email")
    @Mapping(target = "phone", source = "doctor.user.phone")
    @Mapping(target = "dateOfBirth", source = "doctor.user.dateOfBirth")
    @Mapping(target = "gender", source = "doctor.user.gender")
    @Mapping(target = "address", source = "doctor.user.address")
    @Mapping(target = "avatar", source = "doctor.user.avatar")
    @Mapping(target = "status", source = "doctor.user.status")
    @Mapping(target = "departmentId", source = "doctor.department.departmentId")
    @Mapping(target = "departmentName", source = "doctor.department.departmentName")
    DoctorResponse toDoctorResponse(Doctor doctor);
}
