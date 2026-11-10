package com.example.HospitalBE.appointment.mapper;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.response.AppointmentDetailResponse;
import com.example.HospitalBE.appointment.dto.response.AppointmentReminderResponse;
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
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AppointmentMapper {

    /**
     * Patient-facing projection: carries full appointment and doctor/room context for the UI.
     */
    @Mapping(target = "appointmentId", source = "appointmentId")
    @Mapping(target = "appointmentCode", expression = "java(formatAppointmentCode(appointment))")
    @Mapping(target = "doctorName", source = "schedule.doctor.user.fullName")
    @Mapping(target = "specialty", source = "schedule.doctor.specialty")
    @Mapping(target = "doctorAvatar", source = "schedule.doctor.user.avatar")
    @Mapping(target = "departmentName", source = "schedule.department.departmentName")
    @Mapping(target = "roomName", source = "schedule.room.roomName")
    @Mapping(target = "roomNumber", source = "schedule.room.roomNumber")
    @Mapping(target = "floor", source = "schedule.room.floor")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "reason", source = "reason")
    @Mapping(target = "timeSlot", expression = "java(formatTimeSlot(appointment))")
    @Mapping(target = "date", expression = "java(appointment.getStartTime() != null ? appointment.getStartTime().toLocalDate() : null)")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "queueNumber", source = "queueNumber")
    AppointmentResponse toAppointmentResponse(Appointment appointment);

    List<AppointmentResponse> toAppointmentResponseList(List<Appointment> appointments);

    @Mapping(target = "appointmentId", source = "appointmentId")
    @Mapping(target = "appointmentCode", expression = "java(formatAppointmentCode(appointment))")
    @Mapping(target = "doctorName", source = "schedule.doctor.user.fullName")
    @Mapping(target = "specialty", source = "schedule.doctor.specialty")
    @Mapping(target = "doctorAvatar", source = "schedule.doctor.user.avatar")
    @Mapping(target = "departmentName", source = "schedule.department.departmentName")
    @Mapping(target = "roomName", source = "schedule.room.roomName")
    @Mapping(target = "roomNumber", source = "schedule.room.roomNumber")
    @Mapping(target = "floor", source = "schedule.room.floor")
    @Mapping(target = "queueNumber", source = "queueNumber")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "consultationFee", ignore = true)
    @Mapping(target = "reason", source = "reason")
    @Mapping(target = "timeSlot", expression = "java(formatTimeSlot(appointment))")
    @Mapping(target = "date", expression = "java(appointment.getStartTime() != null ? appointment.getStartTime().toLocalDate() : null)")
    @Mapping(target = "startTime", expression = "java(appointment.getStartTime() != null ? appointment.getStartTime().toLocalTime() : null)")
    @Mapping(target = "endTime", expression = "java(appointment.getEndTime() != null ? appointment.getEndTime().toLocalTime() : null)")
    AppointmentDetailResponse toAppointmentDetailResponse(Appointment appointment);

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

    @Mapping(target = "appointmentId", source = "appointmentId")
    @Mapping(target = "patientEmail", source = "patient.user.email")
    @Mapping(target = "patientName", source = "patient.user.fullName")
    @Mapping(target = "doctorName", source = "schedule.doctor.user.fullName")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "roomName", source = "schedule.room.roomName")
    @Mapping(target = "floor", source = "schedule.room.floor")
    @Mapping(target = "departmentName", source = "schedule.department.departmentName")
    AppointmentReminderResponse toAppointmentReminderResponse(Appointment appointment);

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

    default String formatAppointmentCode(Appointment appointment) {
        if (appointment == null) {
            return null;
        }
        if (appointment.getStartTime() != null) {
            String datePart = appointment.getStartTime().format(DateTimeFormatter.ofPattern("yyMMdd"));
            int q = appointment.getQueueNumber() != null ? appointment.getQueueNumber() : 1;
            return String.format("APT-%s-%03d", datePart, q);
        }
        return appointment.getAppointmentId() != null
                ? "APT-" + appointment.getAppointmentId().toString().substring(0, 8).toUpperCase()
                : null;
    }

    default String formatTimeSlot(Appointment appointment) {
        if (appointment == null || appointment.getStartTime() == null || appointment.getEndTime() == null) {
            return null;
        }
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("HH:mm");
        return appointment.getStartTime().toLocalTime().format(fmt) + " - " + appointment.getEndTime().toLocalTime().format(fmt);
    }


}
