package com.example.HospitalBE.appointment;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.mapper.AppointmentMapper;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Closing a visit is the final appointment transition:
 * COMPLETED -> CLOSED, done by the patient or by a cashier on their behalf.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("Appointment closure")
class AppointmentClosureTest {

    @Mock private AppointmentRepository appointmentRepository;
    @Mock private com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository scheduleRepository;
    @Mock private com.example.HospitalBE.patient.repository.PatientRepository patientRepository;
    @Mock private org.springframework.data.redis.core.StringRedisTemplate redis;
    @Mock private org.redisson.api.RedissonClient redissonClient;
    @Mock private com.example.HospitalBE.utils.QRCodeService qrCodeService;
    @Mock private com.example.HospitalBE.utils.MBBankService mbBankService;
    @Mock private com.example.HospitalBE.doctor.repository.DoctorRepository doctorRepository;
    @Mock private com.example.HospitalBE.doctor.mapper.DoctorMapper doctorMapper;

    @Spy private AppointmentMapper appointmentMapper = Mappers.getMapper(AppointmentMapper.class);

    @InjectMocks private AppointmentService appointmentService;

    private static final UUID APPOINTMENT_ID = UUID.randomUUID();
    private static final UUID PATIENT_ID = UUID.randomUUID();
    private static final UUID CASHIER_ID = UUID.randomUUID();
    private static final UUID OTHER_PATIENT_ID = UUID.randomUUID();

    private Appointment appointment;

    @BeforeEach
    void setUp() {
        User patientUser = User.builder().userId(PATIENT_ID).fullName("Jane Patient").build();
        Patient patient = Patient.builder().user(patientUser).build();
        patient.setUserId(PATIENT_ID);

        appointment = Appointment.builder()
                .appointmentId(APPOINTMENT_ID)
                .patient(patient)
                .status(AppointmentStatus.COMPLETED)
                .queueNumber(3)
                .startTime(LocalDateTime.now())
                .endTime(LocalDateTime.now().plusMinutes(30))
                .build();

        when(appointmentRepository.findById(APPOINTMENT_ID)).thenReturn(Optional.of(appointment));
        when(appointmentRepository.save(any(Appointment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Nested
    @DisplayName("Patient closes their visit")
    class PatientClosure {

        @Test
        void completedVisitBecomesClosed() {
            appointmentService.confirmClosure(APPOINTMENT_ID, PATIENT_ID, false);

            assertEquals(AppointmentStatus.CLOSED, appointment.getStatus());
            assertEquals(PATIENT_ID, appointment.getConfirmedBy());
            assertNotNull(appointment.getPatientConfirmedAt());
            verify(appointmentRepository).save(appointment);
        }

        @Test
        @DisplayName("a patient cannot close somebody else's visit")
        void foreignVisitRejected() {
            AppException ex = assertThrows(AppException.class,
                    () -> appointmentService.confirmClosure(APPOINTMENT_ID, OTHER_PATIENT_ID, false));

            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
            verify(appointmentRepository, never()).save(any());
        }
    }

    @Nested
    @DisplayName("Cashier closes on behalf")
    class CashierClosure {

        @Test
        void cashierMayCloseAnyCompletedVisit() {
            appointmentService.confirmClosure(APPOINTMENT_ID, CASHIER_ID, true);

            assertEquals(AppointmentStatus.CLOSED, appointment.getStatus());
            assertEquals(CASHIER_ID, appointment.getConfirmedBy());
        }
    }

    @Nested
    @DisplayName("State machine")
    class StateMachine {

        @Test
        @DisplayName("CLOSED is final: closing twice is rejected")
        void alreadyClosedRejected() {
            appointment.setStatus(AppointmentStatus.CLOSED);

            AppException ex = assertThrows(AppException.class,
                    () -> appointmentService.confirmClosure(APPOINTMENT_ID, PATIENT_ID, false));
            assertEquals(ErrorCode.APPOINTMENT_ALREADY_CLOSED, ex.getErrorCode());
            verify(appointmentRepository, never()).save(any());
        }

        @Test
        @DisplayName("a visit that is not completed yet cannot be closed")
        void bookedVisitRejected() {
            appointment.setStatus(AppointmentStatus.BOOKED);

            AppException ex = assertThrows(AppException.class,
                    () -> appointmentService.confirmClosure(APPOINTMENT_ID, PATIENT_ID, false));
            assertEquals(ErrorCode.APPOINTMENT_NOT_COMPLETED, ex.getErrorCode());
        }

        @Test
        void unknownAppointmentRejected() {
            UUID missing = UUID.randomUUID();
            when(appointmentRepository.findById(missing)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> appointmentService.confirmClosure(missing, PATIENT_ID, false));
            assertEquals(ErrorCode.APPOINTMENT_NOT_FOUND, ex.getErrorCode());
        }
    }
}
