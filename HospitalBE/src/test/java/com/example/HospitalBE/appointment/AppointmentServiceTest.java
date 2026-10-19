package com.example.HospitalBE.appointment;

import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.mapper.AppointmentMapper;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.schedule.generation.entity.Schedule;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleRepository;
import com.example.HospitalBE.utils.MBBankService;
import com.example.HospitalBE.utils.dto.mbbank.MBTransaction;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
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
    private org.springframework.data.redis.core.SetOperations<String, String> setOps;

    @Mock
    private ZSetOperations<String, String> zsetOps;

    @Mock
    private MBBankService mbBankService;

    @Spy
    private AppointmentMapper appointmentMapper = Mappers.getMapper(AppointmentMapper.class);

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
        lenient().when(redis.opsForSet()).thenReturn(setOps);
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
        String transferContent = "BK261018ABCDEF";
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("slotId", slotId);
        slotData.put("scheduleId", scheduleId.toString());
        slotData.put("status", AppointmentStatus.LOCKED.name());
        slotData.put("lockedByPatientId", patientId1.toString());
        slotData.put("lockExpiresAt", String.valueOf(System.currentTimeMillis() + 200000));
        slotData.put("startTime", LocalDateTime.now().plusHours(2).toString());
        slotData.put("endTime", LocalDateTime.now().plusHours(2).plusMinutes(15).toString());
        slotData.put("queueNumber", "2");
        slotData.put("transferContent", transferContent);
        slotData.put("amount", "2000");

        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(slotData);
        when(redis.opsForZSet()).thenReturn(zsetOps);

        MBTransaction tx = MBTransaction.builder()
                .refNo("FT26290270668943")
                .description("NGUYEN HOANG HAO chuyen tien " + transferContent)
                .creditAmount("2000")
                .build();
        when(mbBankService.fetchTodayTransactions()).thenReturn(List.of(tx));

        Schedule schedule = new Schedule();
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
        verify(setOps).add("appointment:bank:processed_refs", "FT26290270668943");
        verify(lock).unlock();
    }

    @Test
    void testMatchTransaction_NormalizationMatches() {
        MBTransaction tx = MBTransaction.builder()
                .refNo("FT1001")
                .description("CUSTOMER NGUYEN HOANG HAO chuyen tien DC-TT261017ABCD")
                .creditAmount("5000")
                .build();

        boolean matched = appointmentService.matchTransaction(tx, "DC-TT261017ABCD", 2000L, slotId, patientId1.toString());
        assertTrue(matched, "Nội dung chuẩn hoá chứa transferContent và đủ tiền thì phải khớp");
    }

    @Test
    void testMatchTransaction_User1Underpaid_RejectedAndMarkedNotAssignedToUser2() {
        // User 1 chuyển khoản thiếu tiền (yêu cầu 5000, chỉ chuyển 2000)
        MBTransaction tx = MBTransaction.builder()
                .refNo("FT1002")
                .description("CUSTOMER NGUYEN HOANG HAO chuyen tien BK-USER1")
                .creditAmount("2000")
                .build();

        // Kiểm tra khớp cho User 1
        boolean matchedUser1 = appointmentService.matchTransaction(tx, "BK-USER1", 5000L, "slot-user-1", patientId1.toString());
        assertFalse(matchedUser1, "User 1 chuyển thiếu tiền phải bị từ chối");

        // Giao dịch FT1002 phải được đưa vào danh sách processed_refs và underpaid_refs
        verify(setOps).add("appointment:bank:processed_refs", "FT1002");
        verify(setOps).add("appointment:bank:underpaid_refs", "FT1002");

        // Giả lập sau đó Redis đã có FT1002 trong processed_refs
        when(setOps.isMember("appointment:bank:processed_refs", "FT1002")).thenReturn(true);

        // Kiểm tra cho User 2 (kể cả User 2 có yêu cầu số tiền là 2000)
        boolean matchedUser2 = appointmentService.matchTransaction(tx, "BK-USER2", 2000L, "slot-user-2", patientId2.toString());
        assertFalse(matchedUser2, "Giao dịch thiếu tiền của User 1 tuyệt đối không được gán cho User 2");
    }

    @Test
    void testReleaseExpiredLockedSlots_RevertsToAvailable() {
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(zsetOps.rangeByScore(eq("appointment:slots:locked"), eq(0.0), anyDouble()))
                .thenReturn(Set.of(slotId));
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("status", AppointmentStatus.LOCKED.name());
        slotData.put("lockExpiresAt", String.valueOf(System.currentTimeMillis() - 1000));
        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(slotData);

        appointmentService.releaseExpiredLockedSlots();

        verify(hashOps).put("appointment:slot:" + slotId, "status", AppointmentStatus.AVAILABLE.name());
        verify(zsetOps).remove("appointment:slots:locked", slotId);
        verify(lock).unlock();
    }
}

