package com.example.HospitalBE.medicalrecord.mapper;

import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordHistory;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordHistoryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordResponse;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordSummaryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.RecordResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MedicalRecordMapper {

    @Mapping(target = "patientId", source = "patient.userId")
    @Mapping(target = "patientName", source = "patient.user.fullName")
    @Mapping(target = "patientGender", source = "patient.user.gender")
    @Mapping(target = "patientCode", source = "patient.citizenId")
    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    @Mapping(target = "departmentId", source = "doctor.department.departmentId")
    @Mapping(target = "departmentName", source = "doctor.department.departmentName")
    @Mapping(target = "appointmentId", source = "appointment.appointmentId")
    @Mapping(target = "appointmentStartTime", source = "appointment.startTime")
    @Mapping(target = "treatmentPlan", source = "treatmentPlan")
    @Mapping(target = "testResults", ignore = true)
    @Mapping(target = "history", ignore = true)
    MedicalRecordResponse toResponse(MedicalRecord record);

    @Mapping(target = "patientId", source = "patient.userId")
    @Mapping(target = "patientName", source = "patient.user.fullName")
    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    @Mapping(target = "departmentId", source = "doctor.department.departmentId")
    @Mapping(target = "departmentName", source = "doctor.department.departmentName")
    @Mapping(target = "appointmentId", source = "appointment.appointmentId")
    @Mapping(target = "testResultCount", ignore = true)
    MedicalRecordSummaryResponse toSummary(MedicalRecord record);

    List<MedicalRecordSummaryResponse> toSummaryList(List<MedicalRecord> records);

    MedicalRecordHistoryResponse toHistoryResponse(MedicalRecordHistory history);

    List<MedicalRecordHistoryResponse> toHistoryResponseList(List<MedicalRecordHistory> histories);

    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    @Mapping(target = "departmentName", source = "doctor.department.departmentName")
    @Mapping(target = "appointmentId", source = "appointment.appointmentId")
    RecordResponse toRecordResponse(MedicalRecord record);

    List<RecordResponse> toRecordResponseList(List<MedicalRecord> records);
}
