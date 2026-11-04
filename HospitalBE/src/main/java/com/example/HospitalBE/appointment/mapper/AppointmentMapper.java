package com.example.HospitalBE.appointment.mapper;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.dto.response.DepartmentAppointmentResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AppointmentMapper {

    /**
     * Patient-facing projection: appointmentId/patientId/scheduleId were removed from the
     * response in favour of doctor/room context, so only the remaining fields are mapped.
     */
    @Mapping(target = "doctorName", source = "schedule.doctor.user.fullName")
    @Mapping(target = "departmentName", source = "schedule.department.departmentName")
    @Mapping(target = "roomName", source = "schedule.room.roomName")
    @Mapping(target = "date", expression = "java(appointment.getStartTime() != null ? appointment.getStartTime().toLocalDate() : null)")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "queueNumber", source = "queueNumber")
    AppointmentResponse toAppointmentResponse(Appointment appointment);

    List<AppointmentResponse> toAppointmentResponseList(List<Appointment> appointments);

    /**
     * Staff-facing projection used by the department manager, which needs the doctor/room
     * context and the patient's name but not the patient's own booking payload.
     */
    @Mapping(target = "appointmentId", source = "appointmentId")
    @Mapping(target = "patientId", source = "patient.userId")
    @Mapping(target = "patientName", source = "patient.user.fullName")
    @Mapping(target = "patientPhone", source = "patient.user.phone")
    @Mapping(target = "patientGender", source = "patient.user.gender")
    @Mapping(target = "patientDateOfBirth", source = "patient.user.dateOfBirth")
    @Mapping(target = "scheduleId", source = "schedule.id")
    @Mapping(target = "doctorId", source = "schedule.doctor.userId")
    @Mapping(target = "doctorName", source = "schedule.doctor.user.fullName")
    @Mapping(target = "departmentId", source = "schedule.department.departmentId")
    @Mapping(target = "departmentName", source = "schedule.department.departmentName")
    @Mapping(target = "roomId", source = "schedule.room.roomId")
    @Mapping(target = "roomNumber", source = "schedule.room.roomNumber")
    DepartmentAppointmentResponse toDepartmentAppointmentResponse(Appointment appointment);

    List<DepartmentAppointmentResponse> toDepartmentAppointmentResponseList(List<Appointment> appointments);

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
    @Mapping(target = "shiftType", source = "shiftType")
    AppointmentSlot toAppointmentSlot(
            String slotId,
            UUID scheduleId,
            UUID roomId,
            UUID doctorId,
            UUID departmentId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            Integer queueNumber,
            AppointmentStatus status,
            String shiftType
    );

    default AppointmentSlot toAppointmentSlot(Map<Object, Object> data, AppointmentStatus status) {
        if (data == null || data.isEmpty()) {
            return null;
        }
        LocalDateTime start = LocalDateTime.parse((String) data.get("startTime"));
        String shiftType = (String) data.get("shiftType");
        if (shiftType == null || shiftType.isBlank()) {
            LocalTime time = start.toLocalTime();
            if (time.isBefore(LocalTime.of(12, 0))) {
                shiftType = "MORNING";
            } else if (time.isBefore(LocalTime.of(17, 0))) {
                shiftType = "AFTERNOON";
            } else {
                shiftType = "EVENING";
            }
        } else if ("NIGHT".equalsIgnoreCase(shiftType)) {
            shiftType = "EVENING";
        }
        return toAppointmentSlot(
                (String) data.get("slotId"),
                UUID.fromString((String) data.get("scheduleId")),
                UUID.fromString((String) data.get("roomId")),
                UUID.fromString((String) data.get("doctorId")),
                UUID.fromString((String) data.get("departmentId")),
                start,
                LocalDateTime.parse((String) data.get("endTime")),
                data.get("queueNumber") != null ? Integer.valueOf((String) data.get("queueNumber")) : 0,
                status,
                shiftType
        );
    }
}
