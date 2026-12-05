package com.example.HospitalBE.doctor.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.dto.response.DoctorPatientSummaryResponse;
import com.example.HospitalBE.doctor.dto.response.DoctorQueueItemResponse;
import com.example.HospitalBE.doctor.enums.DoctorStatus;
import com.example.HospitalBE.doctor.repository.DoctorQueueRepository;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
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

    /** Availability broadcast by the doctor themselves; defaults to AVAILABLE. */
    @Transactional(readOnly = true)
    public String getMyStatus(String doctorEmail) {
        var doctor = doctorRepository.findByUserEmailWithUserAndDepartment(doctorEmail)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));
        return doctor.getStatus() != null ? doctor.getStatus() : DoctorStatus.AVAILABLE.name();
    }

    @Transactional
    public String updateMyStatus(String doctorEmail, String status) {
        DoctorStatus parsed = parseDoctorStatus(status);
        var doctor = doctorRepository.findByUserEmailWithUserAndDepartment(doctorEmail)
                .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));
        doctor.setStatus(parsed.name());
        doctorRepository.save(doctor);
        log.info("Doctor status updated doctorId={}, status={}", doctor.getUserId(), parsed);
        return parsed.name();
    }

    /**
     * Every appointment (visit) of the logged-in doctor, newest first, optionally filtered
     * by an inclusive [from, to) window and by status.
     */
    @Transactional(readOnly = true)
    public List<DoctorQueueItemResponse> getMyVisits(String doctorEmail, LocalDate from, LocalDate to, String status) {
        UUID doctorUserId = resolveDoctorUserId(doctorEmail);

        LocalDateTime fromTs = from != null ? from.atStartOfDay() : null;
        LocalDateTime toTs = to != null ? to.plusDays(1).atStartOfDay() : null;
        AppointmentStatus statusFilter = parseStatus(status);

        List<DoctorQueueItemResponse> items = new ArrayList<>();
        for (Appointment appointment : doctorQueueRepository.findVisitsByDoctor(doctorUserId)) {
            if (fromTs != null && appointment.getStartTime().isBefore(fromTs)) {
                continue;
            }
            if (toTs != null && !appointment.getStartTime().isBefore(toTs)) {
                continue;
            }
            if (statusFilter != null && appointment.getStatus() != statusFilter) {
                continue;
            }
            items.add(toItem(appointment));
        }
        items.sort(Comparator.comparing(DoctorQueueItemResponse::getStartTime,
                Comparator.nullsLast(Comparator.reverseOrder())));
        return items;
    }

    /**
     * Patients treated by the doctor, aggregated from their visits so the directory is
     * always consistent with the appointment and medical record modules.
     */
    @Transactional(readOnly = true)
    public List<DoctorPatientSummaryResponse> getMyPatients(String doctorEmail, String search) {
        UUID doctorUserId = resolveDoctorUserId(doctorEmail);

        Map<UUID, DoctorPatientSummaryResponse> byPatient = new LinkedHashMap<>();
        Map<UUID, Integer> totalVisits = new LinkedHashMap<>();
        Map<UUID, Integer> completedVisits = new LinkedHashMap<>();

        for (Appointment appointment : doctorQueueRepository.findVisitsByDoctor(doctorUserId)) {
            if (appointment.getPatient() == null) {
                continue;
            }
            var user = appointment.getPatient().getUser();
            if (user == null) {
                continue;
            }
            UUID patientId = appointment.getPatient().getUserId();

            totalVisits.merge(patientId, 1, Integer::sum);
            if (appointment.getStatus() == AppointmentStatus.COMPLETED
                    || appointment.getStatus() == AppointmentStatus.CLOSED) {
                completedVisits.merge(patientId, 1, Integer::sum);
            }

            DoctorPatientSummaryResponse existing = byPatient.get(patientId);
            if (existing == null) {
                byPatient.put(patientId, DoctorPatientSummaryResponse.builder()
                        .patientId(patientId)
                        .fullName(user.getFullName())
                        .phone(user.getPhone())
                        .email(user.getEmail())
                        .gender(user.getGender() != null ? user.getGender().name() : null)
                        .dateOfBirth(user.getDateOfBirth() != null ? user.getDateOfBirth().toString() : null)
                        .bloodType(null)
                        .lastVisitAt(appointment.getStartTime())
                        .totalVisits(1)
                        .completedVisits(0)
                        .lastReason(appointment.getReason())
                        .build());
            } else if (existing.getLastVisitAt() == null
                    || appointment.getStartTime().isAfter(existing.getLastVisitAt())) {
                existing.setLastVisitAt(appointment.getStartTime());
                existing.setLastReason(appointment.getReason());
            }
        }

        List<DoctorPatientSummaryResponse> patients = new ArrayList<>(byPatient.values());
        for (DoctorPatientSummaryResponse patient : patients) {
            patient.setTotalVisits(totalVisits.getOrDefault(patient.getPatientId(), 0));
            patient.setCompletedVisits(completedVisits.getOrDefault(patient.getPatientId(), 0));
        }

        if (search != null && !search.isBlank()) {
            String needle = search.trim().toLowerCase(Locale.ROOT);
            patients.removeIf(p -> {
                String name = p.getFullName() != null ? p.getFullName().toLowerCase(Locale.ROOT) : "";
                String phone = p.getPhone() != null ? p.getPhone() : "";
                String email = p.getEmail() != null ? p.getEmail().toLowerCase(Locale.ROOT) : "";
                return !name.contains(needle) && !phone.contains(needle) && !email.contains(needle);
            });
        }

        patients.sort(Comparator.comparing(DoctorPatientSummaryResponse::getLastVisitAt,
                Comparator.nullsLast(Comparator.reverseOrder())));
        return patients;
    }

    /**
     * Triage bucket of a ticket. Appointments are always created from the hospital
     * schedule, so they are SCHEDULED unless the reason already marks them as urgent
     * or priority. The value matches the front-end QueuePriority labels.
     */
    private String derivePriority(Appointment appointment) {
        String reason = appointment.getReason() != null
                ? appointment.getReason().toLowerCase(Locale.ROOT) : "";
        if (reason.contains("emergency") || reason.contains("cấp cứu") || reason.contains("cap cuu")) {
            return "EMERGENCY";
        }
        if (reason.contains("urgent") || reason.contains("priority") || reason.contains("ưu tiên")
                || reason.contains("uu tien")) {
            return "PRIORITY";
        }
        return "SCHEDULED";
    }

    private DoctorStatus parseDoctorStatus(String status) {        if (status == null || status.isBlank()) {
            throw new AppException(ErrorCode.INVALID_STATUS);
        }
        try {
            return DoctorStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new AppException(ErrorCode.INVALID_STATUS);
        }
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
        var rawRecord = appointment.getMedicalRecord();
        var record = (rawRecord != null && rawRecord.getStatus() != MedicalRecordStatus.CANCELLED)
                ? rawRecord : null;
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
                .priority(derivePriority(appointment))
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
