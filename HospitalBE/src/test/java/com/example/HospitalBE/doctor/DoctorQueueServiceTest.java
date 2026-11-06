package com.example.HospitalBE.doctor;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.dto.response.DoctorQueueItemResponse;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorQueueRepository;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.doctor.service.DoctorQueueService;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("DoctorQueueService")
class DoctorQueueServiceTest {

    @Mock private DoctorRepository doctorRepository;
    @Mock private DoctorQueueRepository doctorQueueRepository;

    @InjectMocks private DoctorQueueService doctorQueueService;

    private static final String DOCTOR_EMAIL = "doctor@hospital.com";
    private static final UUID DOCTOR_ID = UUID.randomUUID();
    private static final UUID OTHER_DOCTOR_ID = UUID.randomUUID();
    private static final UUID PATIENT_ID = UUID.randomUUID();

    private Appointment appointment;

    @BeforeEach
    void setUp() {
        User doctorUser = User.builder().userId(DOCTOR_ID).fullName("Dr House").build();
        Doctor doctor = Doctor.builder().user(doctorUser).build();
        doctor.setUserId(DOCTOR_ID);
        when(doctorRepository.findByUserEmailWithUserAndDepartment(DOCTOR_EMAIL))
                .thenReturn(Optional.of(doctor));

        User patientUser = User.builder()
                .userId(PATIENT_ID)
                .fullName("Jane Patient")
                .phone("0900000000")
                .build();
        Patient patient = Patient.builder().user(patientUser).build();
        patient.setUserId(PATIENT_ID);

        ScheduleAssignment schedule = ScheduleAssignment.builder().doctor(doctor).build();
        appointment = Appointment.builder()
                .appointmentId(UUID.randomUUID())
                .patient(patient)
                .schedule(schedule)
                .queueNumber(3)
                .status(AppointmentStatus.BOOKED)
                .startTime(LocalDateTime.now())
                .endTime(LocalDateTime.now().plusMinutes(30))
                .build();

        when(doctorQueueRepository.findByDoctorAndDateRange(any(), any(), any()))
                .thenReturn(new ArrayList<>(List.of(appointment)));
        when(doctorQueueRepository.findById(appointment.getAppointmentId()))
                .thenReturn(Optional.of(appointment));
        when(doctorQueueRepository.save(any(Appointment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    // ===================================================================== QUEUE

    @Nested
    @DisplayName("Queue")
    class Queue {

        @Test
        void returnsDoctorAppointmentsForTheDay() {
            List<DoctorQueueItemResponse> queue =
                    doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), null);

            assertEquals(1, queue.size());
            assertEquals(appointment.getAppointmentId(), queue.get(0).getAppointmentId());
            assertEquals(3, queue.get(0).getQueueNumber());
            assertEquals("Jane Patient", queue.get(0).getPatientName());
            assertEquals(AppointmentStatus.BOOKED, queue.get(0).getStatus());
            assertNull(queue.get(0).getRecordCode());
        }

        @Test
        void exposesExistingMedicalRecord() {
            MedicalRecord record = MedicalRecord.builder()
                    .recordId(UUID.randomUUID())
                    .recordCode("MR-2026-000001")
                    .build();
            appointment.setMedicalRecord(record);

            DoctorQueueItemResponse item =
                    doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), null).get(0);

            assertEquals("MR-2026-000001", item.getRecordCode());
            assertNotNull(item.getMedicalRecordId());
        }

        @Test
        void filtersByStatus() {
            assertEquals(1, doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), "BOOKED").size());
            assertEquals(0,
                    doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), "COMPLETED").size());
        }

        @Test
        void rejectsUnknownStatus() {
            AppException ex = assertThrows(AppException.class,
                    () -> doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), "NOPE"));
            assertEquals(ErrorCode.INVALID_STATUS, ex.getErrorCode());
        }

        @Test
        void rejectsUnknownDoctor() {
            when(doctorRepository.findByUserEmailWithUserAndDepartment(DOCTOR_EMAIL))
                    .thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), null));
            assertEquals(ErrorCode.DOCTOR_NOT_FOUND, ex.getErrorCode());
        }
    }

    // ================================================================== COMPLETE

    @Nested
    @DisplayName("Complete appointment")
    class Complete {

        @Test
        @DisplayName("BOOKED -> COMPLETED and the queue status follows")
        void completesBookedAppointment() {
            DoctorQueueItemResponse result =
                    doctorQueueService.completeAppointment(DOCTOR_EMAIL, appointment.getAppointmentId());

            assertEquals(AppointmentStatus.COMPLETED, appointment.getStatus());
            assertEquals(AppointmentStatus.COMPLETED, result.getStatus());
            verify(doctorQueueRepository).save(appointment);

            // The queue now reports the ticket as completed.
            appointment.setStatus(AppointmentStatus.COMPLETED);
            assertEquals(1,
                    doctorQueueService.getQueue(DOCTOR_EMAIL, LocalDate.now(), "COMPLETED").size());
        }

        @Test
        @DisplayName("idempotent for an already completed appointment")
        void alreadyCompletedIsNoop() {
            appointment.setStatus(AppointmentStatus.COMPLETED);

            DoctorQueueItemResponse result =
                    doctorQueueService.completeAppointment(DOCTOR_EMAIL, appointment.getAppointmentId());

            assertEquals(AppointmentStatus.COMPLETED, result.getStatus());
            verify(doctorQueueRepository, never()).save(any());
        }

        @Test
        @DisplayName("a doctor cannot complete another doctor's appointment")
        void rejectsForeignAppointment() {
            Doctor other = Doctor.builder().build();
            other.setUserId(OTHER_DOCTOR_ID);
            appointment.setSchedule(ScheduleAssignment.builder().doctor(other).build());

            AppException ex = assertThrows(AppException.class,
                    () -> doctorQueueService.completeAppointment(DOCTOR_EMAIL, appointment.getAppointmentId()));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
            verify(doctorQueueRepository, never()).save(any());
        }

        @Test
        void rejectsUnknownAppointment() {
            UUID missing = UUID.randomUUID();
            when(doctorQueueRepository.findById(missing)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> doctorQueueService.completeAppointment(DOCTOR_EMAIL, missing));
            assertEquals(ErrorCode.APPOINTMENT_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("an appointment that is not BOOKED cannot be completed")
        void rejectsNonBookedStatus() {
            appointment.setStatus(AppointmentStatus.AVAILABLE);

            AppException ex = assertThrows(AppException.class,
                    () -> doctorQueueService.completeAppointment(DOCTOR_EMAIL, appointment.getAppointmentId()));
            assertEquals(ErrorCode.INVALID_STATUS, ex.getErrorCode());
        }
    }
}
