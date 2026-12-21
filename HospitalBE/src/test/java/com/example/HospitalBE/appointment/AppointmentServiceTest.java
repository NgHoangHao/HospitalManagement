package com.example.HospitalBE.appointment;

import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppointmentDetailResponse;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.dto.response.SlotResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.mapper.AppointmentMapper;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.utils.PayOSService;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentInfo;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentLink;
import com.example.HospitalBE.utils.dto.payos.PayOSWebhookData;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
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
    private PayOSService payOSService;

    @Mock
    private com.example.HospitalBE.doctor.repository.DoctorRepository doctorRepository;

    @Mock
    private com.example.HospitalBE.doctor.mapper.DoctorMapper doctorMapper;

    @Spy
    private AppointmentMapper appointmentMapper = Mappers.getMapper(AppointmentMapper.class);
    @Mock private com.example.HospitalBE.appointment.service.AppointmentReminderService appointmentReminderService;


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
        when(payOSService.createPaymentLink(anyLong(), eq(2000L), anyString(), any(), any(), anyLong()))
                .thenAnswer(inv -> PayOSPaymentLink.builder()
                        .orderCode(inv.getArgument(0))
                        .amount(2000L)
                        .description("DATLICHKHAM")
                        .checkoutUrl("https://pay.payos.vn/web/abc")
                        .qrCode("000201...")
                        .bin("970422")
                        .accountNumber("123456789")
                        .accountName("HOSPITAL")
                        .build());

        BookSlotRequest request = BookSlotRequest.builder()
                .slotId(slotId)
                .build();

        BookSlotResponse response = appointmentService.bookSlot(request, patientId1);

        assertNotNull(response);
        assertEquals(AppointmentStatus.LOCKED, response.getStatus());
        assertEquals(patientId1, response.getPatientId());
        assertEquals("https://pay.payos.vn/web/abc", response.getCheckoutUrl());
        assertNotNull(response.getOrderCode());
        assertTrue(response.getQrCodeUrl().startsWith("https://img.vietqr.io/image/970422-123456789"));
        verify(hashOps).putAll(eq("appointment:payos:order:" + response.getOrderCode()), anyMap());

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
                .build();

        AppException ex = assertThrows(AppException.class, () -> appointmentService.bookSlot(request, patientId2));
        assertEquals(ErrorCode.SLOT_ALREADY_LOCKED, ex.getErrorCode());
        verify(lock).unlock();
    }

    private Map<Object, Object> lockedSlotData(String orderCode) {
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("slotId", slotId);
        slotData.put("scheduleId", scheduleId.toString());
        slotData.put("status", AppointmentStatus.LOCKED.name());
        slotData.put("lockedByPatientId", patientId1.toString());
        slotData.put("lockExpiresAt", String.valueOf(System.currentTimeMillis() + 200000));
        slotData.put("startTime", LocalDateTime.now().plusHours(2).toString());
        slotData.put("endTime", LocalDateTime.now().plusHours(2).plusMinutes(15).toString());
        slotData.put("queueNumber", "2");
        slotData.put("amount", "2000");
        slotData.put("payosOrderCode", orderCode);
        return slotData;
    }

    private Map<Object, Object> orderMapping() {
        Map<Object, Object> order = new HashMap<>();
        order.put("slotId", slotId);
        order.put("patientId", patientId1.toString());
        order.put("amount", "2000");
        return order;
    }

    private void stubAppointmentCreation() {
        ScheduleAssignment schedule = new ScheduleAssignment();
        schedule.setId(scheduleId);
        when(scheduleRepository.findByIdWithDetails(scheduleId)).thenReturn(Optional.of(schedule));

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
    }

    @Test
    void testPayOSWebhook_PaidOrderBooksSlot() {
        String orderCode = "1766300000000123";
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(lockedSlotData(orderCode));
        when(hashOps.entries("appointment:payos:order:" + orderCode)).thenReturn(orderMapping());
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(Long.parseLong(orderCode))
                .amount(2000L)
                .reference("FT26290270668943")
                .code("00")
                .build());
        stubAppointmentCreation();

        appointmentService.handlePayOSWebhook("raw-body");

        verify(hashOps).put("appointment:slot:" + slotId, "status", AppointmentStatus.BOOKED.name());
        verify(hashOps).put("appointment:slot:" + slotId, "paymentRefNo", "FT26290270668943");
        verify(setOps).add("appointment:payos:processed_orders", orderCode);
        verify(redis, never()).delete(anyString());
        verify(lock).unlock();
    }

    @Test
    void testPayOSWebhook_UnderpaidOrderIsNotBooked() {
        String orderCode = "1766300000000456";
        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(lockedSlotData(orderCode));
        when(hashOps.entries("appointment:payos:order:" + orderCode)).thenReturn(orderMapping());
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(Long.parseLong(orderCode))
                .amount(1000L)
                .code("00")
                .build());

        appointmentService.handlePayOSWebhook("raw-body");

        verify(hashOps, never()).put("appointment:slot:" + slotId, "status", AppointmentStatus.BOOKED.name());
        verify(setOps).add("appointment:payos:processed_orders", orderCode);
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void testPayOSWebhook_UnknownOrderIsIgnored() {
        when(hashOps.entries("appointment:payos:order:123")).thenReturn(Collections.emptyMap());
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(123L).amount(3000L).code("00").build());

        appointmentService.handlePayOSWebhook("raw-body");

        verify(appointmentRepository, never()).save(any());
        verify(redissonClient, never()).getLock(anyString());
    }

    @Test
    void testConfirmPayment_FallsBackToPayOSStatusWhenWebhookMissing() {
        String orderCode = "1766300000000789";
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(lockedSlotData(orderCode));
        when(hashOps.entries("appointment:payos:order:" + orderCode)).thenReturn(orderMapping());
        when(payOSService.getPaymentLinkInfo(Long.parseLong(orderCode))).thenReturn(PayOSPaymentInfo.builder()
                .orderCode(Long.parseLong(orderCode))
                .amount(2000L)
                .amountPaid(2000L)
                .status("PAID")
                .reference("FT999")
                .build());
        stubAppointmentCreation();

        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(
                ConfirmPaymentRequest.builder().slotId(slotId).build(), patientId1);

        assertNotNull(response);
        verify(hashOps).put("appointment:slot:" + slotId, "status", AppointmentStatus.BOOKED.name());
        verify(setOps).add("appointment:payos:processed_orders", orderCode);
        verify(lock, times(2)).unlock();
    }

    @Test
    void testConfirmPayment_NotPaidYetThrows() {
        String orderCode = "1766300000000999";
        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(lockedSlotData(orderCode));
        when(payOSService.getPaymentLinkInfo(Long.parseLong(orderCode))).thenReturn(PayOSPaymentInfo.builder()
                .orderCode(Long.parseLong(orderCode)).amount(2000L).amountPaid(0L).status("PENDING").build());

        assertThrows(com.example.HospitalBE.common.exception.BusinessException.class, () ->
                appointmentService.confirmPaymentAndCreateAppointment(
                        ConfirmPaymentRequest.builder().slotId(slotId).build(), patientId1));
        verify(appointmentRepository, never()).save(any());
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

    @Test
    void testGetSlotsByDepartmentAndDateRange_DeduplicatesAndGroupsByShift() {
        UUID departmentId = UUID.randomUUID();
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        UUID roomId1 = UUID.randomUUID();
        UUID roomId2 = UUID.randomUUID();

        when(redis.opsForSet()).thenReturn(setOps);
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(redis.opsForHash()).thenReturn(hashOps);
        when(setOps.members("appointment:slots:rooms")).thenReturn(Set.of(roomId1.toString(), roomId2.toString()));

        String slot1 = "slot-1";
        String slot2 = "slot-2";
        String slot3 = "slot-3";

        when(zsetOps.rangeByScore(eq("appointment:slots:room:" + roomId1), anyDouble(), anyDouble()))
                .thenReturn(Set.of(slot1, slot2));
        when(zsetOps.rangeByScore(eq("appointment:slots:room:" + roomId2), anyDouble(), anyDouble()))
                .thenReturn(Set.of(slot3));

        LocalDateTime morningTime = today.atTime(8, 0);
        LocalDateTime afternoonTime = today.atTime(13, 0);

        // slot1: 08:00 morning, AVAILABLE
        Map<Object, Object> h1 = new HashMap<>();
        h1.put("slotId", slot1);
        h1.put("scheduleId", scheduleId.toString());
        h1.put("roomId", roomId1.toString());
        h1.put("doctorId", UUID.randomUUID().toString());
        h1.put("departmentId", departmentId.toString());
        h1.put("startTime", morningTime.toString());
        h1.put("endTime", morningTime.plusMinutes(15).toString());
        h1.put("queueNumber", "1");
        h1.put("status", AppointmentStatus.AVAILABLE.name());
        h1.put("shiftType", "MORNING");

        // slot2: 08:00 morning duplicate time, but BOOKED
        Map<Object, Object> h2 = new HashMap<>();
        h2.put("slotId", slot2);
        h2.put("scheduleId", scheduleId.toString());
        h2.put("roomId", roomId1.toString());
        h2.put("doctorId", UUID.randomUUID().toString());
        h2.put("departmentId", departmentId.toString());
        h2.put("startTime", morningTime.toString());
        h2.put("endTime", morningTime.plusMinutes(15).toString());
        h2.put("queueNumber", "2");
        h2.put("status", AppointmentStatus.BOOKED.name());
        h2.put("shiftType", "MORNING");

        // slot3: 13:00 afternoon, AVAILABLE
        Map<Object, Object> h3 = new HashMap<>();
        h3.put("slotId", slot3);
        h3.put("scheduleId", scheduleId.toString());
        h3.put("roomId", roomId2.toString());
        h3.put("doctorId", UUID.randomUUID().toString());
        h3.put("departmentId", departmentId.toString());
        h3.put("startTime", afternoonTime.toString());
        h3.put("endTime", afternoonTime.plusMinutes(15).toString());
        h3.put("queueNumber", "1");
        h3.put("status", AppointmentStatus.AVAILABLE.name());
        h3.put("shiftType", "AFTERNOON");

        when(hashOps.entries("appointment:slot:" + slot1)).thenReturn(h1);
        when(hashOps.entries("appointment:slot:" + slot2)).thenReturn(h2);
        when(hashOps.entries("appointment:slot:" + slot3)).thenReturn(h3);

        Map<String, List<SlotResponse>> result =
                appointmentService.getSlotsByDepartmentAndDateRange(today, today, departmentId);

        assertNotNull(result);
        assertTrue(result.containsKey("MORNING"));
        assertTrue(result.containsKey("AFTERNOON"));

        // MORNING should have 1 deduplicated slot (out of slot1 and slot2)
        List<SlotResponse> morningSlots = result.get("MORNING");
        assertEquals(1, morningSlots.size());
        assertEquals(morningTime, morningSlots.get(0).getStartTime());
        assertEquals(morningTime.plusMinutes(15), morningSlots.get(0).getEndTime());

        // AFTERNOON should have 1 slot
        List<SlotResponse> afternoonSlots = result.get("AFTERNOON");
        assertEquals(1, afternoonSlots.size());
        assertEquals(afternoonTime, afternoonSlots.get(0).getStartTime());
        assertEquals(afternoonTime.plusMinutes(15), afternoonSlots.get(0).getEndTime());
    }

    @Test
    void testGetDoctorsBySlot_ReturnsDoctorsWithSlotIdAndStatus() {
        UUID departmentId = UUID.randomUUID();
        UUID doctorId1 = UUID.randomUUID();
        UUID roomId1 = UUID.randomUUID();
        LocalDateTime targetTime = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).atTime(10, 0);

        when(redis.opsForSet()).thenReturn(setOps);
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(redis.opsForHash()).thenReturn(hashOps);
        when(setOps.members("appointment:slots:rooms")).thenReturn(Set.of(roomId1.toString()));

        String slot1 = "doc-slot-1";
        when(zsetOps.rangeByScore(eq("appointment:slots:room:" + roomId1), anyDouble(), anyDouble()))
                .thenReturn(Set.of(slot1));

        Map<Object, Object> h1 = new HashMap<>();
        h1.put("slotId", slot1);
        h1.put("doctorId", doctorId1.toString());
        h1.put("departmentId", departmentId.toString());
        h1.put("startTime", targetTime.toString());
        h1.put("endTime", targetTime.plusMinutes(15).toString());
        h1.put("status", AppointmentStatus.AVAILABLE.name());
        when(hashOps.entries("appointment:slot:" + slot1)).thenReturn(h1);

        com.example.HospitalBE.doctor.entity.Doctor mockDoctor = new com.example.HospitalBE.doctor.entity.Doctor();
        mockDoctor.setUserId(doctorId1);
        when(doctorRepository.findAllByIdWithUserAndDepartment(anyCollection())).thenReturn(List.of(mockDoctor));

        com.example.HospitalBE.doctor.dto.response.DoctorResponse mockResponse = new com.example.HospitalBE.doctor.dto.response.DoctorResponse();
        mockResponse.setDoctorId(doctorId1);
        mockResponse.setFullName("Dr. Test");
        when(doctorMapper.toDoctorResponse(mockDoctor)).thenReturn(mockResponse);

        List<com.example.HospitalBE.doctor.dto.response.DoctorResponse> doctors =
                appointmentService.getDoctorsBySlot(targetTime, null, departmentId);

        assertEquals(1, doctors.size());
        assertEquals(doctorId1, doctors.get(0).getDoctorId());
        assertEquals(slot1, doctors.get(0).getSlotId());
        assertEquals(AppointmentStatus.AVAILABLE, doctors.get(0).getSlotStatus());
    }

    @Test
    void testGetAppointmentBySlotId_SuccessWithCachedInfo() {
        String testSlotId = "slot-test-01";
        Map<Object, Object> data = new HashMap<>();
        data.put("slotId", testSlotId);
        data.put("doctorName", "Dr. Nguyen Van A");
        data.put("departmentName", "Cardiology");
        data.put("roomName", "Room 101");
        data.put("startTime", "2026-11-02T08:00:00");
        data.put("endTime", "2026-11-02T08:15:00");

        when(redis.opsForHash()).thenReturn(hashOps);
        when(hashOps.entries("appointment:slot:" + testSlotId)).thenReturn(data);

        AppointmentDetailResponse response = appointmentService.getAppointmentBySlotId(testSlotId);

        assertNotNull(response);
        assertEquals("Dr. Nguyen Van A", response.getDoctorName());
        assertEquals("Cardiology", response.getDepartmentName());
        assertEquals("Room 101", response.getRoomName());
        assertEquals(java.time.LocalTime.of(8, 0), response.getStartTime());
        assertEquals(java.time.LocalTime.of(8, 15), response.getEndTime());
        assertEquals(java.time.LocalDate.of(2026, 11, 2), response.getDate());
    }

    @Test
    void testGetAppointmentBySlotId_NotFound() {
        when(redis.opsForHash()).thenReturn(hashOps);
        when(hashOps.entries("appointment:slot:invalid-slot")).thenReturn(Collections.emptyMap());

        AppException ex = assertThrows(AppException.class, () ->
                appointmentService.getAppointmentBySlotId("invalid-slot")
        );
        assertEquals(ErrorCode.SLOT_NOT_FOUND, ex.getErrorCode());
    }

    @Test
    @SuppressWarnings("unchecked")
    void testGenerateSlots_MarksSlotBookedWhenDbAppointmentExists() {
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(zone);
        UUID schedId = UUID.randomUUID();
        UUID roomId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        UUID deptId = UUID.randomUUID();
        UUID apptId = UUID.randomUUID();

        com.example.HospitalBE.shift.entity.Shift shift = com.example.HospitalBE.shift.entity.Shift.builder()
                .shiftId(UUID.randomUUID())
                .startTime(java.time.LocalTime.of(8, 0))
                .endTime(java.time.LocalTime.of(8, 30))
                .durationMinutes(30)
                .type(com.example.HospitalBE.shift.enums.ShiftType.MORNING)
                .overnight(false)
                .active(true)
                .build();
        com.example.HospitalBE.room.entity.Room room = com.example.HospitalBE.room.entity.Room.builder()
                .roomId(roomId)
                .roomName("Cardio 101")
                .build();
        com.example.HospitalBE.user.entity.User docUser = com.example.HospitalBE.user.entity.User.builder()
                .userId(docId)
                .fullName("Dr. Cardio")
                .build();
        com.example.HospitalBE.doctor.entity.Doctor doc = com.example.HospitalBE.doctor.entity.Doctor.builder()
                .userId(docId)
                .user(docUser)
                .build();
        com.example.HospitalBE.department.entity.Department dept = com.example.HospitalBE.department.entity.Department.builder()
                .departmentId(deptId)
                .departmentName("Cardiology")
                .build();
        ScheduleAssignment sa = ScheduleAssignment.builder()
                .id(schedId)
                .shift(shift)
                .room(room)
                .doctor(doc)
                .department(dept)
                .workDate(today)
                .assignmentType(com.example.HospitalBE.schedule.generation.enums.AssignmentType.ROOM_ASSIGNED)
                .status(com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.PUBLISHED)
                .workingMinutes(30)
                .overtime(false)
                .build();

        when(scheduleRepository.findForSlotGeneration(any(), any(), any())).thenReturn(List.of(sa));
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(zsetOps.count(anyString(), anyDouble(), anyDouble())).thenReturn(0L);
        lenient().when(zsetOps.rangeByScoreWithScores(anyString(), anyDouble(), anyDouble())).thenReturn(Collections.emptySet());

        Patient patient = Patient.builder().userId(patientId1).build();
        LocalDateTime bookedStart = LocalDateTime.of(today, java.time.LocalTime.of(8, 15));
        Appointment dbAppt = Appointment.builder()
                .appointmentId(apptId)
                .patient(patient)
                .schedule(sa)
                .startTime(bookedStart)
                .endTime(bookedStart.plusMinutes(15))
                .status(AppointmentStatus.BOOKED)
                .queueNumber(2)
                .build();
        lenient().when(appointmentRepository.findAll()).thenReturn(List.of(dbAppt));
        // If repository method exists in GREEN phase, stub via Answer on mock
        mockDetailsBookedLookup(appointmentRepository, List.of(dbAppt));

        long score0800 = LocalDateTime.of(today, java.time.LocalTime.of(8, 0)).atZone(zone).toEpochSecond();
        long score0815 = bookedStart.atZone(zone).toEpochSecond();
        String slot0800 = "appointment:slot:" + schedId + ":" + score0800;
        String slot0815 = "appointment:slot:" + schedId + ":" + score0815;

        Map<String, Map<String, String>> captured = new HashMap<>();
        doAnswer(inv -> {
            String key = inv.getArgument(0);
            Map<String, String> map = inv.getArgument(1);
            captured.put(key, new HashMap<>(map));
            return null;
        }).when(hashOps).putAll(anyString(), anyMap());

        appointmentService.generateSlots();

        assertTrue(captured.containsKey(slot0800));
        assertEquals(AppointmentStatus.AVAILABLE.name(), captured.get(slot0800).get("status"));
        assertTrue(captured.containsKey(slot0815));
        assertEquals(AppointmentStatus.BOOKED.name(), captured.get(slot0815).get("status"),
                "Slot with matching DB appointment must be marked BOOKED");
        assertEquals(apptId.toString(), captured.get(slot0815).get("appointmentId"));
        assertEquals(patientId1.toString(), captured.get(slot0815).get("lockedByPatientId"));
    }

    @Test
    void testGenerateSlots_UpgradesExistingAvailableRedisSlotWhenDbAppointmentSeeded() {
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(zone);
        UUID schedId = UUID.randomUUID();
        UUID roomId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        UUID deptId = UUID.randomUUID();
        UUID apptId = UUID.randomUUID();

        com.example.HospitalBE.shift.entity.Shift shift = com.example.HospitalBE.shift.entity.Shift.builder()
                .shiftId(UUID.randomUUID())
                .startTime(java.time.LocalTime.of(9, 0))
                .endTime(java.time.LocalTime.of(9, 15))
                .durationMinutes(15)
                .type(com.example.HospitalBE.shift.enums.ShiftType.MORNING)
                .overnight(false)
                .active(true)
                .build();
        ScheduleAssignment sa = ScheduleAssignment.builder()
                .id(schedId)
                .shift(shift)
                .room(com.example.HospitalBE.room.entity.Room.builder().roomId(roomId).roomName("R1").build())
                .doctor(com.example.HospitalBE.doctor.entity.Doctor.builder()
                        .userId(docId)
                        .user(com.example.HospitalBE.user.entity.User.builder().userId(docId).fullName("Dr").build())
                        .build())
                .department(com.example.HospitalBE.department.entity.Department.builder().departmentId(deptId).departmentName("Cardiology").build())
                .workDate(today)
                .assignmentType(com.example.HospitalBE.schedule.generation.enums.AssignmentType.ROOM_ASSIGNED)
                .status(com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.PUBLISHED)
                .workingMinutes(15)
                .overtime(false)
                .build();

        when(scheduleRepository.findForSlotGeneration(any(), any(), any())).thenReturn(List.of(sa));
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(zsetOps.count(anyString(), anyDouble(), anyDouble())).thenReturn(1L);
        lenient().when(zsetOps.rangeByScoreWithScores(anyString(), anyDouble(), anyDouble())).thenReturn(Collections.emptySet());

        LocalDateTime start = LocalDateTime.of(today, java.time.LocalTime.of(9, 0));
        long score = start.atZone(zone).toEpochSecond();
        String existingSlotId = schedId + ":" + score;
        String slotKey = "appointment:slot:" + existingSlotId;

        Appointment dbAppt = Appointment.builder()
                .appointmentId(apptId)
                .patient(Patient.builder().userId(patientId1).build())
                .schedule(sa)
                .startTime(start)
                .endTime(start.plusMinutes(15))
                .status(AppointmentStatus.COMPLETED)
                .queueNumber(1)
                .build();
        mockDetailsBookedLookup(appointmentRepository, List.of(dbAppt));

        appointmentService.generateSlots();

        verify(hashOps).put(slotKey, "status", AppointmentStatus.BOOKED.name());
        verify(hashOps).put(slotKey, "appointmentId", apptId.toString());
        verify(zsetOps).remove("appointment:slots:locked", existingSlotId);
    }

    @Test
    void testGenerateSlots_PreservesExistingLockedSlotWithoutDbAppointment() {
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(zone);
        UUID schedId = UUID.randomUUID();
        UUID roomId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();
        UUID deptId = UUID.randomUUID();

        com.example.HospitalBE.shift.entity.Shift shift = com.example.HospitalBE.shift.entity.Shift.builder()
                .shiftId(UUID.randomUUID())
                .startTime(java.time.LocalTime.of(10, 0))
                .endTime(java.time.LocalTime.of(10, 15))
                .durationMinutes(15)
                .type(com.example.HospitalBE.shift.enums.ShiftType.MORNING)
                .overnight(false)
                .active(true)
                .build();
        ScheduleAssignment sa = ScheduleAssignment.builder()
                .id(schedId)
                .shift(shift)
                .room(com.example.HospitalBE.room.entity.Room.builder().roomId(roomId).roomName("R1").build())
                .doctor(com.example.HospitalBE.doctor.entity.Doctor.builder()
                        .userId(docId)
                        .user(com.example.HospitalBE.user.entity.User.builder().userId(docId).fullName("Dr").build())
                        .build())
                .department(com.example.HospitalBE.department.entity.Department.builder().departmentId(deptId).departmentName("Cardiology").build())
                .workDate(today)
                .assignmentType(com.example.HospitalBE.schedule.generation.enums.AssignmentType.ROOM_ASSIGNED)
                .status(com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.PUBLISHED)
                .workingMinutes(15)
                .overtime(false)
                .build();

        when(scheduleRepository.findForSlotGeneration(any(), any(), any())).thenReturn(List.of(sa));
        when(appointmentRepository.findByScheduleIdsAndStatuses(anyCollection(), anyCollection()))
                .thenReturn(Collections.emptyList());
        when(redis.opsForZSet()).thenReturn(zsetOps);
        when(zsetOps.count(anyString(), anyDouble(), anyDouble())).thenReturn(1L);

        appointmentService.generateSlots();

        verify(hashOps, never()).putAll(anyString(), anyMap());
        verify(hashOps, never()).put(anyString(), eq("status"), anyString());
    }

    @Test
    void getAppointmentByIdRejectsAnotherPatient() {
        UUID apptId = UUID.randomUUID();
        Appointment appt = Appointment.builder()
                .appointmentId(apptId)
                .patient(Patient.builder().userId(patientId1).build())
                .build();
        when(appointmentRepository.findByIdWithDetails(apptId)).thenReturn(Optional.of(appt));

        AppException ex = assertThrows(AppException.class,
                () -> appointmentService.getAppointmentById(apptId, patientId2, true));
        assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
    }

    @Test
    void getAppointmentByIdAllowsOwningPatient() {
        UUID apptId = UUID.randomUUID();
        Appointment appt = Appointment.builder()
                .appointmentId(apptId)
                .patient(Patient.builder().userId(patientId1).build())
                .build();
        when(appointmentRepository.findByIdWithDetails(apptId)).thenReturn(Optional.of(appt));

        AppointmentDetailResponse response = appointmentService.getAppointmentById(apptId, patientId1, true);
        assertNotNull(response);
    }

    @Test
    void getAppointmentByIdAllowsStaffWithoutOwnershipCheck() {
        UUID apptId = UUID.randomUUID();
        UUID staffId = UUID.randomUUID();
        Appointment appt = Appointment.builder()
                .appointmentId(apptId)
                .patient(Patient.builder().userId(patientId1).build())
                .build();
        when(appointmentRepository.findByIdWithDetails(apptId)).thenReturn(Optional.of(appt));

        AppointmentDetailResponse response = appointmentService.getAppointmentById(apptId, staffId, false);
        assertNotNull(response);
    }

    @Test
    void getAppointmentBySlotIdRejectsSlotLockedByAnotherPatient() {
        Map<Object, Object> slotData = new HashMap<>();
        slotData.put("startTime", "2026-12-05T09:00:00");
        slotData.put("endTime", "2026-12-05T09:15:00");
        slotData.put("lockedByPatientId", patientId1.toString());
        when(hashOps.entries("appointment:slot:" + slotId)).thenReturn(slotData);

        AppException ex = assertThrows(AppException.class,
                () -> appointmentService.getAppointmentBySlotId(slotId, patientId2, true));
        assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
    }

    private static void mockDetailsBookedLookup(AppointmentRepository repo, List<Appointment> result) {
        when(repo.findByScheduleIdsAndStatuses(anyCollection(), anyCollection())).thenReturn(result);
    }
}

