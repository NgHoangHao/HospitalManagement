package com.example.HospitalBE.appointment;

import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.data.redis.core.HashOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private ScheduleAssigmentRepository scheduleRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private PatientRepository patientRepository;

    @Mock
    private StringRedisTemplate redis;

    @Mock
    private RedissonClient redissonClient;

    @Mock
    private RLock lock;

    @Mock
    private HashOperations<String, Object, Object> hashOps;

    @Mock
    private ZSetOperations<String, String> zsetOps;

    @InjectMocks
    private AppointmentService appointmentService;

    private final String slotId = "schedule-123:1700000000";
    private final UUID patientId1 = UUID.randomUUID();
    private final UUID patientId2 = UUID.randomUUID();
    private final UUID scheduleId = UUID.randomUUID();

    @BeforeEach
    void setUp() throws InterruptedException {
        lenient().when(redissonClient.getLock(anyString())).thenReturn(lock);
        lenient().when(lock.tryLock(anyLong(), anyLong(), any(TimeUnit.class))).thenReturn(true);
        lenient().when(lock.isHeldByCurrentThread()).thenReturn(true);
        lenient().when(redis.opsForHash()).thenReturn(hashOps);
    }

    @Test
    void testBookSlot_User1Success() {
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("slotId", slotId);
        slotData.put("status", AppointmentStatus.AVAILABLE.name());
        slotData.put("startTime", LocalDateTime.now().plusHours(1).toString());
        slotData.put("endTime", LocalDateTime.now().plusHours(1).plusMinutes(15).toString());
        slotData.put("queueNumber", "1");

        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(slotData);
        when(redis.opsForZSet()).thenReturn(zsetOps);

        BookSlotRequest request = BookSlotRequest.builder()
                .slotId(slotId)
                .patientId(patientId1)
                .build();

        BookSlotResponse response = appointmentService.bookSlot(request);

        assertNotNull(response);
        assertEquals(AppointmentStatus.LOCKED, response.getStatus());
        assertEquals(patientId1, response.getPatientId());

        // Verify status changed to LOCKED on Redis
        verify(hashOps).put("appointment:slot:" + slotId, "status", AppointmentStatus.LOCKED.name());
        verify(lock).unlock();
    }

    @Test
    void testBookSlot_User2ThrowsExceptionWhenStatusIsLocked() {
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("slotId", slotId);
        slotData.put("status", AppointmentStatus.LOCKED.name());
        // lockExpiresAt in the future (within 5 minutes)
        slotData.put("lockExpiresAt", String.valueOf(System.currentTimeMillis() + 200000));

        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(slotData);

        BookSlotRequest request = BookSlotRequest.builder()
                .slotId(slotId)
                .patientId(patientId2)
                .build();

        AppException ex = assertThrows(AppException.class, () -> appointmentService.bookSlot(request));
        assertEquals(ErrorCode.SLOT_ALREADY_LOCKED, ex.getErrorCode());
        verify(lock).unlock();
    }

    @Test
    void testConfirmPaymentAndCreateAppointment_Success() {
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("slotId", slotId);
        slotData.put("scheduleId", scheduleId.toString());
        slotData.put("status", AppointmentStatus.LOCKED.name());
        slotData.put("lockedByPatientId", patientId1.toString());
        slotData.put("lockExpiresAt", String.valueOf(System.currentTimeMillis() + 200000));
        slotData.put("startTime", LocalDateTime.now().plusHours(2).toString());
        slotData.put("endTime", LocalDateTime.now().plusHours(2).plusMinutes(15).toString());
        slotData.put("queueNumber", "2");

        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(slotData);
        when(redis.opsForZSet()).thenReturn(zsetOps);

        ScheduleAssignment schedule = new ScheduleAssignment();
        schedule.setId(scheduleId);
        when(scheduleRepository.findById(scheduleId)).thenReturn(Optional.of(schedule));

        Patient patient = new Patient();
        patient.setUserId(patientId1);
        when(patientRepository.findById(patientId1)).thenReturn(Optional.of(patient));

        Appointment savedAppointment = Appointment.builder()
                .appointmentId(UUID.randomUUID())
                .patient(patient)
                .schedule(schedule)
                .startTime(LocalDateTime.now().plusHours(2))
                .endTime(LocalDateTime.now().plusHours(2).plusMinutes(15))
                .status(AppointmentStatus.BOOKED)
                .queueNumber(2)
                .build();
        when(appointmentRepository.save(any(Appointment.class))).thenReturn(savedAppointment);

        ConfirmPaymentRequest request = ConfirmPaymentRequest.builder()
                .slotId(slotId)
                .patientId(patientId1)
                .build();

        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(request);

        assertNotNull(response);
        assertEquals(AppointmentStatus.BOOKED, response.getStatus());

        // Verify slot status on Redis updated to BOOKED and slot is NOT deleted
        verify(hashOps).put("appointment:slot:" + slotId, "status", AppointmentStatus.BOOKED.name());
        verify(redis, never()).delete(anyString());
        verify(lock).unlock();
    }

    @Test
    void testReleaseExpiredLockedSlots_RevertsToAvailable() {
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(zsetOps.rangeByScore(eq("appointment:slots:locked"), eq(0.0), anyDouble()))
                .thenReturn(Set.of(slotId));
        when(hashOps.get("appointment:slot:" + slotId, "status"))
                .thenReturn(AppointmentStatus.LOCKED.name());

        appointmentService.releaseExpiredLockedSlots();

        verify(hashOps).put("appointment:slot:" + slotId, "status", AppointmentStatus.AVAILABLE.name());
        verify(zsetOps).remove("appointment:slots:locked", slotId);
        verify(lock).unlock();
    }
}

