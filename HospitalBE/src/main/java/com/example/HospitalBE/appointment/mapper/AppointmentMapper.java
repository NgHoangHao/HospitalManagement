package com.example.HospitalBE.appointment.mapper;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AppointmentMapper {

    @Mapping(target = "patientId", source = "patient.userId")
    @Mapping(target = "scheduleId", source = "schedule.id")
    AppointmentResponse toAppointmentResponse(Appointment appointment);

    List<AppointmentResponse> toAppointmentResponseList(List<Appointment> appointments);

    @Mapping(target = "appointmentId", ignore = true)
    @Mapping(target = "patient", source = "patient")
    @Mapping(target = "schedule", source = "schedule")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "reason", source = "reason")
    @Mapping(target = "queueNumber", source = "queueNumber")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "medicalRecord", ignore = true)
    @Mapping(target = "invoices", ignore = true)
    Appointment toAppointment(
            Patient patient,
            ScheduleAssignment schedule,
            LocalDateTime startTime,
            LocalDateTime endTime,
            AppointmentStatus status,
            String reason,
            Integer queueNumber
    );

    @Mapping(target = "slotId", source = "slotId")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "patientId", source = "patientId")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "queueNumber", source = "queueNumber")
    @Mapping(target = "lockExpiresAt", source = "lockExpiresAt")
    @Mapping(target = "remainingSeconds", source = "remainingSeconds")
    @Mapping(target = "message", source = "message")
    @Mapping(target = "qrCodeUrl", source = "qrCodeUrl")
    BookSlotResponse toBookSlotResponse(
            String slotId,
            AppointmentStatus status,
            UUID patientId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            Integer queueNumber,
            long lockExpiresAt,
            long remainingSeconds,
            String message,
            String qrCodeUrl
    );

    @Mapping(target = "slotId", source = "slotId")
    @Mapping(target = "scheduleId", source = "scheduleId")
    @Mapping(target = "roomId", source = "roomId")
    @Mapping(target = "doctorId", source = "doctorId")
    @Mapping(target = "departmentId", source = "departmentId")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "queueNumber", source = "queueNumber")
    @Mapping(target = "status", source = "status")
    AppointmentSlot toAppointmentSlot(
            String slotId,
            UUID scheduleId,
            UUID roomId,
            UUID doctorId,
            UUID departmentId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            Integer queueNumber,
            AppointmentStatus status
    );

    default AppointmentSlot toAppointmentSlot(Map<Object, Object> data, AppointmentStatus status) {
        if (data == null || data.isEmpty()) {
            return null;
        }
        return toAppointmentSlot(
                (String) data.get("slotId"),
                UUID.fromString((String) data.get("scheduleId")),
                UUID.fromString((String) data.get("roomId")),
                UUID.fromString((String) data.get("doctorId")),
                UUID.fromString((String) data.get("departmentId")),
                LocalDateTime.parse((String) data.get("startTime")),
                LocalDateTime.parse((String) data.get("endTime")),
                Integer.valueOf((String) data.get("queueNumber")),
                status
        );
    }
}
