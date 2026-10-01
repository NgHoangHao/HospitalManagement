package com.example.HospitalBE.user.mapper;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.model.entity.Admin;
import com.example.HospitalBE.model.entity.Cashier;
import com.example.HospitalBE.model.entity.DepartmentManager;
import com.example.HospitalBE.model.entity.Patient;
import com.example.HospitalBE.user.dto.response.GetMeResponse;
import com.example.HospitalBE.user.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {


    @Mapping(target = "userId",              source = "user.userId")
    @Mapping(target = "fullName",            source = "user.fullName")
    @Mapping(target = "email",               source = "user.email")
    @Mapping(target = "phone",               source = "user.phone")
    @Mapping(target = "dateOfBirth",         source = "user.dateOfBirth")
    @Mapping(target = "gender",              source = "user.gender")
    @Mapping(target = "address",             source = "user.address")
    @Mapping(target = "avatar",              source = "user.avatar")
    @Mapping(target = "bloodType",           source = "patient.bloodType")
    @Mapping(target = "healthInsuranceCode", source = "patient.healthInsuranceCode")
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
    GetMeResponse.CashierResponse toCashierResponse(User user, Cashier cashier);


    @Mapping(target = "userId",      source = "userId")
    @Mapping(target = "fullName",    source = "fullName")
    @Mapping(target = "email",       source = "email")
    @Mapping(target = "phone",       source = "phone")
    @Mapping(target = "dateOfBirth", source = "dateOfBirth")
    @Mapping(target = "gender",      source = "gender")
    @Mapping(target = "address",     source = "address")
    @Mapping(target = "avatar",      source = "avatar")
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
    GetMeResponse.DepartmentManagerResponse toDepartmentManagerResponse(User user, DepartmentManager departmentManager);
}
