package com.example.HospitalBE.doctor.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.dto.response.DoctorQueueItemResponse;
import com.example.HospitalBE.doctor.repository.DoctorQueueRepository;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Queue (tickets in arrival order) of the logged-in doctor.
 *
 * The hospital works with printed queue numbers, so every ticket is an appointment:
 * the queue is always derived from appointments, never from free text typed by the user.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DoctorQueueService {

    private final DoctorRepository doctorRepository;
    private final DoctorQueueRepository doctorQueueRepository;

    @Transactional(readOnly = true)
    public List<DoctorQueueItemResponse> getQueue(String doctorEmail, LocalDate date, String status) {
        UUID doctorUserId = resolveDoctorUserId(doctorEmail);

        List<Appointment> appointments = doctorQueueRepository.findByDoctorAndDateRange(
                doctorUserId, date.atStartOfDay(), date.plusDays(1).atStartOfDay());

        AppointmentStatus statusFilter = parseStatus(status);

        List<DoctorQueueItemResponse> items = new ArrayList<>();
        for (Appointment appointment : appointments) {
            if (statusFilter != null && appointment.getStatus() != statusFilter) {
                continue;
            }
            items.add(toItem(appointment));
        }
        items.sort(Comparator
                .comparing(DoctorQueueItemResponse::getQueueNumber,
                        Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(DoctorQueueItemResponse::getStartTime,
                        Comparator.nullsLast(Comparator.naturalOrder())));
        return items;
    }

    /**
     * Marks the visit as finished: the appointment moves to COMPLETED so every module
     * (queue, cashier, reports) sees the same state as the medical record.
     *
     * Idempotent: completing an already completed appointment returns it unchanged.
     * A doctor may only complete their own appointments.
     */
    @Transactional
    public DoctorQueueItemResponse completeAppointment(String doctorEmail, UUID appointmentId) {
        UUID doctorUserId = resolveDoctorUserId(doctorEmail);

        Appointment appointment = doctorQueueRepository.findById(appointmentId)
                .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));

        UUID ownerId = appointment.getSchedule() != null && appointment.getSchedule().getDoctor() != null
                ? appointment.getSchedule().getDoctor().getUserId()
                : null;
        if (!doctorUserId.equals(ownerId)) {
            throw new AppException(ErrorCode.RECORD_ACCESS_DENIED);
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            return toItem(appointment);
        }
        if (appointment.getStatus() != AppointmentStatus.BOOKED) {
            throw new AppException(ErrorCode.INVALID_STATUS);
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        Appointment saved = doctorQueueRepository.save(appointment);
        log.info("Appointment completed id={}, queueNumber={}, doctorId={}",
                appointmentId, saved.getQueueNumber(), doctorUserId);
        return toItem(saved);
    }

    private UUID resolveDoctorUserId(String doctorEmail) {
        return doctorRepository.findByUserEmailWithUserAndDepartment(doctorEmail)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND))
                .getUserId();
    }

    private AppointmentStatus parseStatus(String status) {
        if (status == null || status.isBlank() || "All".equalsIgnoreCase(status)) {
            return null;
        }
        try {
            return AppointmentStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new AppException(ErrorCode.INVALID_STATUS);
        }
    }

    private DoctorQueueItemResponse toItem(Appointment appointment) {
        var record = appointment.getMedicalRecord();
        var patient = appointment.getPatient();
        var user = patient != null ? patient.getUser() : null;
        var schedule = appointment.getSchedule();

        return DoctorQueueItemResponse.builder()
                .appointmentId(appointment.getAppointmentId())
                .queueNumber(appointment.getQueueNumber())
                .startTime(appointment.getStartTime())
                .endTime(appointment.getEndTime())
                .status(appointment.getStatus())
                .reason(appointment.getReason())
                .patientId(patient != null ? patient.getUserId() : null)
                .patientName(user != null ? user.getFullName() : null)
                .patientPhone(user != null ? user.getPhone() : null)
                .patientGender(user != null && user.getGender() != null ? user.getGender().name() : null)
                .patientDateOfBirth(user != null && user.getDateOfBirth() != null
                        ? user.getDateOfBirth().toString() : null)
                .roomId(schedule != null && schedule.getRoom() != null ? schedule.getRoom().getRoomId() : null)
                .roomName(schedule != null && schedule.getRoom() != null ? schedule.getRoom().getRoomName() : null)
                .departmentName(schedule != null && schedule.getDepartment() != null
                        ? schedule.getDepartment().getDepartmentName() : null)
                .medicalRecordId(record != null ? record.getRecordId() : null)
                .recordCode(record != null ? record.getRecordCode() : null)
                .build();
    }
}
