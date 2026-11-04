package com.example.HospitalBE.user.mapper;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.cashier.entity.Cashier;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.user.dto.response.GetMeResponse;
import com.example.HospitalBE.user.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import org.mapstruct.MappingTarget;
import org.mapstruct.BeanMapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import com.example.HospitalBE.user.dto.resquest.UpdateProfileRequest;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "avatar", ignore = true)
    void updateUserFromRequest(UpdateProfileRequest request, @MappingTarget User user);


    @Mapping(target = "userId",              source = "user.userId")
    @Mapping(target = "fullName",            source = "user.fullName")
    @Mapping(target = "email",               source = "user.email")
    @Mapping(target = "phone",               source = "user.phone")
    @Mapping(target = "dateOfBirth",         source = "user.dateOfBirth")
    @Mapping(target = "gender",              source = "user.gender")
    @Mapping(target = "address",             source = "user.address")
    @Mapping(target = "avatar",              source = "user.avatar")
    @Mapping(target = "citizenId",           source = "user.patient.citizenId")
    @Mapping(target = "bloodSugar",          source = "user.patient.bloodSugar")
    @Mapping(target = "weight",              source = "user.patient.weight")
    @Mapping(target = "temperature",         source = "user.patient.temperature")
    @Mapping(
            target = "roles",
            expression = "java(user.getRoles().stream()"
                    + ".map(r -> r.getRoleName().toUpperCase())"
                    + ".toList())"
    )
    GetMeResponse.PatientResponse toPatientResponse(User user, Patient patient);


    @Mapping(target = "userId",            source = "user.userId")
    @Mapping(target = "fullName",          source = "user.fullName")
    @Mapping(target = "email",             source = "user.email")
    @Mapping(target = "phone",             source = "user.phone")
    @Mapping(target = "dateOfBirth",       source = "user.dateOfBirth")
    @Mapping(target = "gender",            source = "user.gender")
    @Mapping(target = "address",           source = "user.address")
    @Mapping(target = "avatar",            source = "user.avatar")
    @Mapping(target = "specialty",         source = "doctor.specialty")
    @Mapping(target = "licenseNumber",     source = "doctor.licenseNumber")
    @Mapping(target = "experienceYears",   source = "doctor.experienceYears")
    @Mapping(target = "monthlyTargetHours",source = "doctor.monthlyTargetHours")
    @Mapping(
            target = "roles",
            expression = "java(user.getRoles().stream()"
                    + ".map(r -> r.getRoleName().toUpperCase())"
                    + ".toList())"
    )
    GetMeResponse.DoctorResponse toDoctorResponse(User user, Doctor doctor);


    @Mapping(target = "userId",       source = "user.userId")
    @Mapping(target = "fullName",     source = "user.fullName")
    @Mapping(target = "email",        source = "user.email")
    @Mapping(target = "phone",        source = "user.phone")
    @Mapping(target = "dateOfBirth",  source = "user.dateOfBirth")
    @Mapping(target = "gender",       source = "user.gender")
    @Mapping(target = "address",      source = "user.address")
    @Mapping(target = "avatar",       source = "user.avatar")
    @Mapping(target = "employeeCode", source = "cashier.employeeCode")
    @Mapping(
            target = "roles",
            expression = "java(user.getRoles().stream()"
                    + ".map(r -> r.getRoleName().toUpperCase())"
                    + ".toList())"
    )
    GetMeResponse.CashierResponse toCashierResponse(User user, Cashier cashier);


    @Mapping(target = "userId",      source = "userId")
    @Mapping(target = "fullName",    source = "fullName")
    @Mapping(target = "email",       source = "email")
    @Mapping(target = "phone",       source = "phone")
    @Mapping(target = "dateOfBirth", source = "dateOfBirth")
    @Mapping(target = "gender",      source = "gender")
    @Mapping(target = "address",     source = "address")
    @Mapping(target = "avatar",      source = "avatar")
    @Mapping(
            target = "roles",
            expression = "java(user.getRoles().stream()"
                    + ".map(r -> r.getRoleName().toUpperCase())"
                    + ".toList())"
    )
    GetMeResponse.AdminResponse toAdminResponse(User user);


    @Mapping(target = "userId",       source = "user.userId")
    @Mapping(target = "fullName",     source = "user.fullName")
    @Mapping(target = "email",        source = "user.email")
    @Mapping(target = "phone",        source = "user.phone")
    @Mapping(target = "dateOfBirth",  source = "user.dateOfBirth")
    @Mapping(target = "gender",       source = "user.gender")
    @Mapping(target = "address",      source = "user.address")
    @Mapping(target = "avatar",       source = "user.avatar")
    @Mapping(target = "employeeCode", source = "departmentManager.employeeCode")
    @Mapping(target = "departmentId", source = "departmentManager.department.departmentId")
    @Mapping(target = "departmentName", source = "departmentManager.department.departmentName")
    @Mapping(
            target = "roles",
            expression = "java(user.getRoles().stream()"
                    + ".map(r -> r.getRoleName().toUpperCase())"
                    + ".toList())"
    )
    GetMeResponse.DepartmentManagerResponse toDepartmentManagerResponse(User user, DepartmentManager departmentManager);
}
