package com.example.HospitalBE.patient.mapper;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.patient.dto.request.RegisterRequest;
import com.example.HospitalBE.patient.dto.response.InfoResponse;
import com.example.HospitalBE.patient.dto.response.PatientResponse;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.Gender;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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

    @Mapping(target = "userId",      source = "patient.userId")
    @Mapping(target = "fullName",    source = "patient.user.fullName")
    @Mapping(target = "email",       source = "patient.user.email")
    @Mapping(target = "phone",       source = "patient.user.phone")
    @Mapping(target = "dateOfBirth", source = "patient.user.dateOfBirth")
    @Mapping(target = "gender",      source = "patient.user.gender")
    @Mapping(target = "address",     source = "patient.user.address")
    @Mapping(target = "avatarUrl",   source = "patient.user.avatar")
    @Mapping(target = "createdAt",   source = "patient.user.createdAt", dateFormat = "yyyy-MM-dd HH:mm:ss")
    @Mapping(target = "citizenId",   source = "patient.citizenId")
    @Mapping(target = "bloodSugar",  source = "patient.bloodSugar")
    @Mapping(target = "weight",      source = "patient.weight")
    @Mapping(target = "temperature", source = "patient.temperature")
    @Mapping(target = "doctorName",  source = "latestAppointment.schedule.doctor.user.fullName")
    @Mapping(target = "location",    source = "latestAppointment.schedule.room.roomName")
    @Mapping(target = "status",      source = "patient.user.status")
    PatientResponse toResponse(Patient patient, Appointment latestAppointment);

    default List<PatientResponse> toResponseList(List<Patient> patients,
                                                 Map<UUID, Appointment> latestByPatient) {
        return patients.stream()
                .map(p -> toResponse(p, latestByPatient.get(p.getUserId())))
                .toList();
    }
}
