package com.example.HospitalBE.appointment.service;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.*;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.mapper.AppointmentMapper;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.mapper.DoctorMapper;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.utils.dto.mbbank.MBTransaction;
import com.example.HospitalBE.utils.MBBankService;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.utils.QRCodeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppointmentService {

    private static final int SLOT_MINUTES = 15;
    private static final int DAYS_AHEAD = 3; // today + next 2 days
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private static final String ROOMS_KEY = "appointment:slots:rooms";          // SET of roomIds with slots
    private static final String ROOM_ZSET = "appointment:slots:room:";          // ZSET: member=slotId, score=startTime epoch
    private static final String SLOT_HASH = "appointment:slot:";                // HASH: slot details
    private static final String LOCKED_SLOTS_ZSET = "appointment:slots:locked"; // ZSET: member=slotId, score=lockExpiresAtMillis
    private static final String LOCK_SLOT_PREFIX = "lock:slot:";                // Redisson lock key

    private static final String PROCESSED_BANK_REFS_KEY = "appointment:bank:processed_refs";
    private static final String UNDERPAID_BANK_REFS_KEY = "appointment:bank:underpaid_refs";

    private static final long PAYMENT_TIMEOUT_MINUTES = 7;                      // Online payment waiting time: 7 minutes
    private static final long DISTRIBUTED_LOCK_WAIT_SECONDS = 3;               // Distributed lock wait timeout
    private static final long DISTRIBUTED_LOCK_LEASE_SECONDS = 30;             // Distributed lock auto-release after 30s on crash

    private final ScheduleAssigmentRepository scheduleRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final StringRedisTemplate redis;
    private final RedissonClient redissonClient;
    private final QRCodeService qrCodeService;
    private final MBBankService mbBankService;
    private final AppointmentMapper appointmentMapper;
    private final DoctorRepository doctorRepository;
    private final DoctorMapper doctorMapper;
    private final AppointmentReminderService appointmentReminderService;

    @Value("${mbbank.default-amount:2000}")
    private Long defaultAmount;

    @Transactional(readOnly = true)
    public void generateSlots() {
        LocalDate from = LocalDate.now(ZONE);
        LocalDate to = from.plusDays(DAYS_AHEAD - 1);

        List<ScheduleAssignment> schedules = scheduleRepository
                .findForSlotGeneration(AssignmentType.ROOM_ASSIGNED, from, to);
        Map<String, Appointment> bookedByScheduleAndStart = new HashMap<>();
        // roomId -> date -> set of epoch-seconds for DB-booked appointments
        Map<UUID, Map<LocalDate, Set<Long>>> dbEpochsByRoomAndDate = new HashMap<>();
        if (!schedules.isEmpty()) {
            List<UUID> scheduleIds = schedules.stream()
                    .map(ScheduleAssignment::getId)
                    .filter(Objects::nonNull)
                    .toList();
            List<Appointment> dbAppointments = appointmentRepository.findByScheduleIdsAndStatuses(
                    scheduleIds,
                    EnumSet.of(AppointmentStatus.BOOKED, AppointmentStatus.COMPLETED, AppointmentStatus.CLOSED)
            );
            if (dbAppointments != null) {
                for (Appointment appt : dbAppointments) {
                    if (appt.getSchedule() != null && appt.getSchedule().getId() != null && appt.getStartTime() != null) {
                        bookedByScheduleAndStart.put(
                                slotLookupKey(appt.getSchedule().getId(), appt.getStartTime()),
                                appt
                        );
                        // Track the epoch so reassignQueueNumbers includes DB-booked slots
                        if (appt.getSchedule().getRoom() != null) {
                            UUID roomId = appt.getSchedule().getRoom().getRoomId();
                            LocalDate day = appt.getStartTime().toLocalDate();
                            long epoch = (long) toEpoch(appt.getStartTime());
                            dbEpochsByRoomAndDate
                                    .computeIfAbsent(roomId, k -> new HashMap<>())
                                    .computeIfAbsent(day, k -> new HashSet<>())
                                    .add(epoch);
                        }
                    }
                }
            }
        }
        Map<UUID, Set<LocalDate>> touched = new HashMap<>();
        int created = 0;

        for (ScheduleAssignment schedule : schedules) {
            created += createSlotsForSchedule(schedule, touched, bookedByScheduleAndStart);
        }
        touched.forEach((roomId, dates) ->
                dates.forEach(date -> {
                    Set<Long> dbEpochs = dbEpochsByRoomAndDate
                            .getOrDefault(roomId, Collections.emptyMap())
                            .getOrDefault(date, Collections.emptySet());
                    reassignQueueNumbers(roomId, date, dbEpochs);
                }));
        log.info("Generated {} slots from {} schedules ({} -> {})",
                created, schedules.size(), from, to);
    }

    private static String slotLookupKey(UUID scheduleId, LocalDateTime startTime) {
        return scheduleId + "|" + startTime.truncatedTo(java.time.temporal.ChronoUnit.MINUTES);
    }

    private int createSlotsForSchedule(
            ScheduleAssignment schedule,
            Map<UUID, Set<LocalDate>> touched,
            Map<String, Appointment> bookedByScheduleAndStart
    ) {
        Shift shift = schedule.getShift();
        UUID roomId = schedule.getRoom().getRoomId();
        LocalDateTime shiftStart = LocalDateTime.of(schedule.getWorkDate(), shift.getStartTime());
        int totalSlots = shift.getDurationMinutes() / SLOT_MINUTES;
        String zsetKey = ROOM_ZSET + roomId;
        int created = 0;
        for (int i = 0; i < totalSlots; i++) {
            LocalDateTime start = shiftStart.plusMinutes((long) i * SLOT_MINUTES);
            LocalDateTime end = start.plusMinutes(SLOT_MINUTES);
            double score = toEpoch(start);
            String slotId = schedule.getId() + ":" + (long) score;
            String slotKey = SLOT_HASH + slotId;
            Appointment matchedAppointment = bookedByScheduleAndStart.get(slotLookupKey(schedule.getId(), start));

            Long existing = redis.opsForZSet().count(zsetKey, score, score);
            if (existing != null && existing > 0) {
                if (matchedAppointment != null) {
                    redis.opsForHash().put(slotKey, "status", AppointmentStatus.BOOKED.name());
                    redis.opsForHash().put(slotKey, "appointmentId", matchedAppointment.getAppointmentId().toString());
                    if (matchedAppointment.getPatient() != null && matchedAppointment.getPatient().getUserId() != null) {
                        redis.opsForHash().put(slotKey, "lockedByPatientId", matchedAppointment.getPatient().getUserId().toString());
                    }
                    redis.opsForHash().delete(slotKey, "lockedAt", "lockExpiresAt", "qrCodeUrl");
                    redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                    touched.computeIfAbsent(roomId, k -> new HashSet<>()).add(start.toLocalDate());
                }
                continue;
            }
            Map<String, String> data = new HashMap<>();
            data.put("slotId", slotId);
            data.put("scheduleId", schedule.getId().toString());
            data.put("roomId", roomId.toString());
            data.put("doctorId", schedule.getDoctor().getUserId().toString());
            data.put("departmentId", schedule.getDepartment().getDepartmentId().toString());
            if (schedule.getDoctor() != null && schedule.getDoctor().getUser() != null) {
                data.put("doctorName", schedule.getDoctor().getUser().getFullName());
            }
            if (schedule.getDepartment() != null) {
                data.put("departmentName", schedule.getDepartment().getDepartmentName());
            }
            if (schedule.getRoom() != null && schedule.getRoom().getRoomName() != null) {
                data.put("roomName", schedule.getRoom().getRoomName());
            }
            data.put("startTime", start.toString());
            data.put("endTime", end.toString());
            data.put("queueNumber", "0");
            if (matchedAppointment != null) {
                data.put("status", AppointmentStatus.BOOKED.name());
                data.put("appointmentId", matchedAppointment.getAppointmentId().toString());
                if (matchedAppointment.getPatient() != null && matchedAppointment.getPatient().getUserId() != null) {
                    data.put("lockedByPatientId", matchedAppointment.getPatient().getUserId().toString());
                }
            } else {
                data.put("status", AppointmentStatus.AVAILABLE.name());
            }
            String shiftTypeName = shift.getType() != null ? shift.getType().name() : "";
            if ("NIGHT".equalsIgnoreCase(shiftTypeName)) {
                shiftTypeName = "EVENING";
            }
            data.put("shiftType", shiftTypeName);
            redis.opsForHash().putAll(slotKey, data);
            redis.opsForZSet().add(zsetKey, slotId, score);
            redis.opsForSet().add(ROOMS_KEY, roomId.toString());
            touched.computeIfAbsent(roomId, k -> new HashSet<>()).add(start.toLocalDate());
            created++;
        }
        return created;
    }

    public BookSlotResponse bookSlot(BookSlotRequest request,UUID patientId) {
        String slotId = request.getSlotId();
        String lockKey = LOCK_SLOT_PREFIX + slotId;
        RLock lock = redissonClient.getLock(lockKey);
        boolean acquired;
        try {
            acquired = lock.tryLock(DISTRIBUTED_LOCK_WAIT_SECONDS, DISTRIBUTED_LOCK_LEASE_SECONDS, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
        if (!acquired) {
            throw new AppException(ErrorCode.SLOT_ALREADY_LOCKED);
        }
        try {
            String slotKey = SLOT_HASH + slotId;
            Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
            if (slotData == null || slotData.isEmpty()) {
                throw new AppException(ErrorCode.SLOT_NOT_FOUND);
            }
            AppointmentStatus currentStatus = resolveSlotStatus(slotData);
            if (currentStatus == AppointmentStatus.LOCKED) {
                throw new AppException(ErrorCode.SLOT_ALREADY_LOCKED);
            }
            if (currentStatus == AppointmentStatus.BOOKED) {
                throw new AppException(ErrorCode.SLOT_ALREADY_BOOKED);
            }
            if (currentStatus != AppointmentStatus.AVAILABLE) {
                throw new AppException(ErrorCode.SLOT_NOT_AVAILABLE);
            }
            long nowMillis = System.currentTimeMillis();
            long lockExpiresAtMillis = nowMillis + TimeUnit.MINUTES.toMillis(PAYMENT_TIMEOUT_MINUTES);
            redis.opsForHash().put(slotKey, "status", AppointmentStatus.LOCKED.name());
            redis.opsForHash().put(slotKey, "lockedByPatientId", patientId.toString());
            redis.opsForHash().put(slotKey, "lockedAt", String.valueOf(nowMillis));
            redis.opsForHash().put(slotKey, "lockExpiresAt", String.valueOf(lockExpiresAtMillis));
            if (request.getReason() != null && !request.getReason().isBlank()) {
                redis.opsForHash().put(slotKey, "reason", request.getReason());
            }
            redis.opsForZSet().add(LOCKED_SLOTS_ZSET, slotId, (double) lockExpiresAtMillis);
            LocalDateTime startTime = LocalDateTime.parse((String) slotData.get("startTime"));
            LocalDateTime endTime = LocalDateTime.parse((String) slotData.get("endTime"));
            Integer queueNumber = Integer.valueOf((String) slotData.get("queueNumber"));
            String qrCodeUrl = null;
            try {
                qrCodeUrl = qrCodeService.generateQRCodeDataUrl(2000L, "Booking" + slotId);
                if (qrCodeUrl != null) {
                    redis.opsForHash().put(slotKey, "qrCodeUrl", qrCodeUrl);
                }
            } catch (Exception e) {
                log.error("Failed to generate QR code for slot {}: {}", slotId, e.getMessage());
            }

            log.info("Slot {} successfully locked by patient {}. Payment expected within {} mins.",
                    slotId, patientId, PAYMENT_TIMEOUT_MINUTES);
            return appointmentMapper.toBookSlotResponse(
                    slotId,
                    AppointmentStatus.LOCKED,
                    patientId,
                    startTime,
                    endTime,
                    queueNumber,
                    lockExpiresAtMillis,
                    PAYMENT_TIMEOUT_MINUTES * 60,
                    "Slot locked successfully. Please complete online payment within 7 minutes!",
                    qrCodeUrl
            );
        } finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    public String normalizeString(String input) {
        if (input == null) return "";
        return input.toUpperCase().replaceAll("[^A-Z0-9]", "");
    }

    public boolean matchTransaction(MBTransaction tx, String transferContent, long requiredAmount, String slotId, String patientId) {
        if (tx == null || tx.getRefNo() == null || tx.getDescription() == null) {
            return false;
        }
        String refNo = tx.getRefNo().trim();
        Boolean alreadyProcessed = redis.opsForSet().isMember(PROCESSED_BANK_REFS_KEY, refNo);
        if (Boolean.TRUE.equals(alreadyProcessed)) {
            return false;
        }
        String descNormalized = normalizeString(tx.getDescription());
        String tcNormalized = normalizeString(transferContent);
        if (tcNormalized.isBlank() || !descNormalized.contains(tcNormalized)) {
            return false;
        }
        long creditAmount = tx.getCreditAmountAsLong();
        if (creditAmount < requiredAmount) {
            log.warn("WARNING: Transaction refNo={} contains transfer code for slot {} (patient {}) but amount is insufficient! Required: {}, Received: {}. Marked as failed to PREVENT assigning to another user.",
                    refNo, slotId, patientId, requiredAmount, creditAmount);
            redis.opsForSet().add(PROCESSED_BANK_REFS_KEY, refNo);
            redis.opsForSet().add(UNDERPAID_BANK_REFS_KEY, refNo);
            return false;
        }
        return true;
    }

    @Transactional
    public AppointmentResponse confirmPaymentAndCreateAppointment(ConfirmPaymentRequest request, UUID patientId) {
        String slotId = request.getSlotId();
        String lockKey = LOCK_SLOT_PREFIX + slotId;
        RLock lock = redissonClient.getLock(lockKey);
        boolean acquired;
        try {
            acquired = lock.tryLock(DISTRIBUTED_LOCK_WAIT_SECONDS, DISTRIBUTED_LOCK_LEASE_SECONDS, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
        if (!acquired) {
            throw new AppException(ErrorCode.SLOT_ALREADY_LOCKED);
        }
        try {
            String slotKey = SLOT_HASH + slotId;
            Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
            if (slotData == null || slotData.isEmpty()) {
                throw new AppException(ErrorCode.SLOT_NOT_FOUND);
            }
            String currentStatusStr = (String) slotData.get("status");
            AppointmentStatus currentStatus = currentStatusStr != null ? AppointmentStatus.valueOf(currentStatusStr) : AppointmentStatus.AVAILABLE;
            if (currentStatus == AppointmentStatus.BOOKED) {
                String existingAppointmentId = (String) slotData.get("appointmentId");
                if (existingAppointmentId != null) {
                    Appointment app = appointmentRepository.findByIdWithDetails(UUID.fromString(existingAppointmentId))
                            .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));
                    return appointmentMapper.toAppointmentResponse(app);
                }
                throw new AppException(ErrorCode.SLOT_ALREADY_BOOKED);
            }
            if (currentStatus != AppointmentStatus.LOCKED) {
                throw new AppException(ErrorCode.SLOT_PAYMENT_TIMEOUT);
            }
            String lockExpiresAtStr = (String) slotData.get("lockExpiresAt");
            if (lockExpiresAtStr != null && System.currentTimeMillis() > Long.parseLong(lockExpiresAtStr)) {
                redis.opsForHash().put(slotKey, "status", AppointmentStatus.AVAILABLE.name());
                redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason", "qrCodeUrl", "transferContent", "amount");
                redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                throw new AppException(ErrorCode.SLOT_PAYMENT_TIMEOUT);
            }
            String lockedByPatientId = (String) slotData.get("lockedByPatientId");
            if (lockedByPatientId != null && !lockedByPatientId.equals(patientId.toString())) {
                throw new BusinessException("Patient does not match the one who locked the slot!");
            }
            String transferContent = (String) slotData.getOrDefault("transferContent", "Booking" + slotId);
            String amountStr = (String) slotData.get("amount");
            long requiredAmount = (amountStr != null && !amountStr.isBlank()) ? Long.parseLong(amountStr) : (defaultAmount != null ? defaultAmount : 2000L);
            List<MBTransaction> transactions = mbBankService.fetchTodayTransactions();
            MBTransaction matchedTx = null;
            for (MBTransaction tx : transactions) {
                if (matchTransaction(tx, transferContent, requiredAmount, slotId, patientId.toString())) {
                    matchedTx = tx;
                    break;
                }
            }
            if (matchedTx == null) {
                // Check if there is an underpaid transaction for this user to return a clear message
                String tcNorm = normalizeString(transferContent);
                boolean wasUnderpaid = transactions.stream().anyMatch(t ->
                        normalizeString(t.getDescription()).contains(tcNorm) && t.getCreditAmountAsLong() < requiredAmount
                );
                if (wasUnderpaid) {
                    throw new BusinessException("Payment failed: Transferred amount is insufficient (" + requiredAmount + " VND required)!");
                }
                throw new BusinessException("No valid transfer transaction found from MBBank for code '" + transferContent + "'. Please try again in a few seconds!");
            }
            String refNo = matchedTx.getRefNo();
            redis.opsForSet().add(PROCESSED_BANK_REFS_KEY, refNo);
            String reason = request.getReason();
            if (reason == null || reason.isBlank()) {
                reason = (String) slotData.getOrDefault("reason", "Appointment booked via system");
            }
            return executeConfirmAndCreateAppointment(slotId, slotKey, slotData, patientId, reason, refNo);
        } finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    public List<AppointmentResponse> checkPendingPaymentsAndConfirm() {
        Set<String> lockedSlotIds = redis.opsForZSet().range(LOCKED_SLOTS_ZSET, 0, -1);
        if (lockedSlotIds == null || lockedSlotIds.isEmpty()) {
            return Collections.emptyList();
        }
        List<MBTransaction> transactions = mbBankService.fetchTodayTransactions();
        if (transactions == null || transactions.isEmpty()) {
            log.info("Polling round: No MBBank transactions returned for today.");
            return Collections.emptyList();
        }
        List<AppointmentResponse> confirmedList = new ArrayList<>();
        for (String slotId : lockedSlotIds) {
            String lockKey = LOCK_SLOT_PREFIX + slotId;
            RLock lock = redissonClient.getLock(lockKey);
            try {
                if (lock.tryLock(DISTRIBUTED_LOCK_WAIT_SECONDS, DISTRIBUTED_LOCK_LEASE_SECONDS, TimeUnit.SECONDS)) {
                    try {
                        String slotKey = SLOT_HASH + slotId;
                        Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
                        if (slotData == null || slotData.isEmpty()) {
                            redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                            continue;
                        }
                        String statusStr = (String) slotData.get("status");
                        if (!AppointmentStatus.LOCKED.name().equals(statusStr)) {
                            continue;
                        }
                        String lockExpiresAtStr = (String) slotData.get("lockExpiresAt");
                        if (lockExpiresAtStr != null && System.currentTimeMillis() > Long.parseLong(lockExpiresAtStr)) {
                            continue;
                        }
                        String transferContent = (String) slotData.getOrDefault("transferContent", "Booking" + slotId);
                        String amountStr = (String) slotData.get("amount");
                        long requiredAmount = (amountStr != null && !amountStr.isBlank()) ? Long.parseLong(amountStr) : (defaultAmount != null ? defaultAmount : 2000L);
                        String patientIdStr = (String) slotData.get("lockedByPatientId");
                        if (patientIdStr == null) {
                            continue;
                        }
                        UUID patientId = UUID.fromString(patientIdStr);
                        MBTransaction matchedTx = null;
                        for (MBTransaction tx : transactions) {
                            if (matchTransaction(tx, transferContent, requiredAmount, slotId, patientIdStr)) {
                                matchedTx = tx;
                                break;
                            }
                        }
                        if (matchedTx != null) {
                            String refNo = matchedTx.getRefNo();
                            redis.opsForSet().add(PROCESSED_BANK_REFS_KEY, refNo);
                            String reason = (String) slotData.getOrDefault("reason", "Appointment booked via system");
                            AppointmentResponse resp = executeConfirmAndCreateAppointment(slotId, slotKey, slotData, patientId, reason, refNo);
                            confirmedList.add(resp);
                            log.info("Smart Polling: Successfully confirmed slotId={}, patientId={}, refNo={}",
                                    slotId, patientId, refNo);
                        }
                    } finally {
                        lock.unlock();
                    }
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } catch (Exception e) {
                log.error("Error while processing automatic payment confirmation for slot {}: {}", slotId, e.getMessage(), e);
            }
        }

        return confirmedList;
    }

    public long countLockedSlots() {
        Long count = redis.opsForZSet().zCard(LOCKED_SLOTS_ZSET);
        return count != null ? count : 0L;
    }

    /**
     * Read-only view of the appointments of one department.
     *
     * <p>Booking and payment stay patient-only: a department manager can follow the
     * department's schedule but must not create or pay for appointments.</p>
     */
    @Transactional(readOnly = true)
    public List<DepartmentAppointmentResponse> getAppointmentsByDepartment(UUID departmentId) {
        return appointmentMapper.toDepartmentAppointmentResponseList(
                appointmentRepository.findAllByDepartmentId(departmentId));
    }

    /**
     * Appointments of one department on a single day, ordered by queue number.
     * Pass {@code null} for {@code date} to keep the previous behaviour (all dates).
     */
    @Transactional(readOnly = true)
    public List<DepartmentAppointmentResponse> getAppointmentsByDepartment(UUID departmentId, LocalDate date) {
        if (date == null) {
            return getAppointmentsByDepartment(departmentId);
        }
        return appointmentMapper.toDepartmentAppointmentResponseList(
                appointmentRepository.findByDepartmentAndDate(
                        departmentId,
                        date.atStartOfDay(),
                        date.plusDays(1).atStartOfDay()));
    }

    /**
     * Paginated view of the appointments of one department.
     *
     * <p>A department can hold thousands of patients, so the page is sliced and counted in the
     * database first; the detailed rows (patient, doctor, room, department) are then loaded for
     * the ids of that page only, keeping the previous queue order.</p>
     *
     * @param date optional day filter; {@code null} means every date of the department
     */
    @Transactional(readOnly = true)
    public PageResponse<DepartmentAppointmentResponse> getAppointmentPageByDepartment(
            UUID departmentId, LocalDate date, PageRequest request) {
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(),
                request.getSize(),
                Sort.by(Sort.Direction.ASC, "queueNumber")
                        .and(Sort.by(Sort.Direction.ASC, "startTime")));

        Page<UUID> idPage = date == null
                ? appointmentRepository.findPageIdsByDepartment(departmentId, pageable)
                : appointmentRepository.findPageIdsByDepartmentAndDate(
                        departmentId,
                        date.atStartOfDay(),
                        date.plusDays(1).atStartOfDay(),
                        pageable);
        List<Appointment> appointments = List.of();
        if (!idPage.getContent().isEmpty()) {
            Map<UUID, Appointment> detailedById = appointmentRepository
                    .findAllByIdsWithDetails(idPage.getContent())
                    .stream()
                    .collect(Collectors.toMap(
                            Appointment::getAppointmentId, Function.identity(), (a1, a2) -> a1));
            appointments = idPage.getContent().stream()
                    .map(detailedById::get)
                    .filter(Objects::nonNull)
                    .toList();
        }
        return PageResponse.from(idPage, appointmentMapper.toDepartmentAppointmentResponseList(appointments));
    }

    /**
     * Appointments of one patient inside one department, newest first.
     */
    @Transactional(readOnly = true)
    public List<DepartmentAppointmentResponse> getAppointmentsByDepartmentAndPatient(
            UUID departmentId, UUID patientId) {
        return appointmentMapper.toDepartmentAppointmentResponseList(
                appointmentRepository.findAllByDepartmentIdAndPatientId(departmentId, patientId));
    }

    private AppointmentResponse executeConfirmAndCreateAppointment(
            String slotId,
            String slotKey,
            Map<Object, Object> slotData,
            UUID patientId,
            String reason,
            String refNo
    ) {
        UUID scheduleId = UUID.fromString((String) slotData.get("scheduleId"));
        ScheduleAssignment schedule = scheduleRepository.findByIdWithDetails(scheduleId)
                .orElseThrow(() -> new AppException(ErrorCode.SCHEDULE_NOT_FOUND));
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        LocalDateTime startTime = LocalDateTime.parse((String) slotData.get("startTime"));
        LocalDateTime endTime = LocalDateTime.parse((String) slotData.get("endTime"));
        Integer queueNumber = Integer.valueOf((String) slotData.get("queueNumber"));
        Appointment appointment = appointmentMapper.toAppointment(
                patient,
                schedule,
                startTime,
                endTime,
                AppointmentStatus.BOOKED,
                reason,
                queueNumber
        );
        Appointment savedAppointment = appointmentRepository.save(appointment);
        appointmentReminderService.scheduleReminder(savedAppointment.getAppointmentId(), startTime);
        redis.opsForHash().put(slotKey, "status", AppointmentStatus.BOOKED.name());
        redis.opsForHash().put(slotKey, "appointmentId", savedAppointment.getAppointmentId().toString());
        if (refNo != null) {
            redis.opsForHash().put(slotKey, "paymentRefNo", refNo);
        }
        redis.opsForHash().delete(slotKey, "lockedAt", "lockExpiresAt", "qrCodeUrl");
        redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
        log.info("Payment confirmed for slot {}. Created Appointment {} with BOOKED status in DB. Kept slot on Redis. RefNo: {}",
                slotId, savedAppointment.getAppointmentId(), refNo);
        return appointmentMapper.toAppointmentResponse(savedAppointment);
    }

    public void cancelSlot(UUID slotId, UUID patientId) {
        String lockKey = LOCK_SLOT_PREFIX + slotId;
        RLock lock = redissonClient.getLock(lockKey);
        try {
            if (lock.tryLock(DISTRIBUTED_LOCK_WAIT_SECONDS, DISTRIBUTED_LOCK_LEASE_SECONDS, TimeUnit.SECONDS)) {
                try {
                    String slotKey = SLOT_HASH + slotId;
                    String statusStr = (String) redis.opsForHash().get(slotKey, "status");
                    if (AppointmentStatus.LOCKED.name().equals(statusStr)) {
                        String lockedBy = (String) redis.opsForHash().get(slotKey, "lockedByPatientId");
                        if (lockedBy == null || lockedBy.equals(patientId.toString())) {
                            redis.opsForHash().put(slotKey, "status", AppointmentStatus.AVAILABLE.name());
                            redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason", "qrCodeUrl", "transferContent", "amount");
                            redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                            log.info("Slot {} manually released back to AVAILABLE by patient {}", slotId, patientId);
                        }
                    }
                } finally {
                    lock.unlock();
                }
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    public void releaseExpiredLockedSlots() {
        long nowMillis = System.currentTimeMillis();
        Set<String> expiredSlotIds = redis.opsForZSet().rangeByScore(LOCKED_SLOTS_ZSET, 0, (double) nowMillis);
        if (expiredSlotIds == null || expiredSlotIds.isEmpty()) {
            return;
        }
        for (String slotId : expiredSlotIds) {
            String lockKey = LOCK_SLOT_PREFIX + slotId;
            RLock lock = redissonClient.getLock(lockKey);
            try {
                if (lock.tryLock(1, 5, TimeUnit.SECONDS)) {
                    try {
                        String slotKey = SLOT_HASH + slotId;
                        Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
                        if (slotData == null || slotData.isEmpty()) {
                            redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                            continue;
                        }
                        String currentStatusStr = (String) slotData.get("status");
                        if (AppointmentStatus.LOCKED.name().equals(currentStatusStr)) {
                            String lockExpiresAtStr = (String) slotData.get("lockExpiresAt");
                            if (lockExpiresAtStr != null && System.currentTimeMillis() <= Long.parseLong(lockExpiresAtStr)) {
                                redis.opsForZSet().add(LOCKED_SLOTS_ZSET, slotId, Double.parseDouble(lockExpiresAtStr));
                                continue;
                            }
                            redis.opsForHash().put(slotKey, "status", AppointmentStatus.AVAILABLE.name());
                            redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason", "qrCodeUrl", "transferContent", "amount");
                            log.info("Slot {} payment timed out after {} mins. Reverted status to AVAILABLE", slotId, PAYMENT_TIMEOUT_MINUTES);
                        }
                        redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                    } finally {
                        lock.unlock();
                    }
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    private AppointmentStatus resolveSlotStatus(Map<Object, Object> h) {
        String statusStr = (String) h.get("status");
        if (statusStr == null) {
            statusStr = (String) h.get("appointmentStatus");
        }
        return statusStr != null ? AppointmentStatus.valueOf(statusStr) : AppointmentStatus.AVAILABLE;
    }

    private void reassignQueueNumbers(UUID roomId, LocalDate date, Set<Long> dbEpochs) {
        String zsetKey = ROOM_ZSET + roomId;
        double min = toEpoch(date.atStartOfDay());
        double max = toEpoch(date.plusDays(1).atStartOfDay()) - 1;
        Set<ZSetOperations.TypedTuple<String>> tuples =
                redis.opsForZSet().rangeByScoreWithScores(zsetKey, min, max);
        if (tuples == null || tuples.isEmpty()) return;

        TreeSet<Long> timeline = new TreeSet<>();
        if (dbEpochs != null) {
            timeline.addAll(dbEpochs);
        }
        for (ZSetOperations.TypedTuple<String> tuple : tuples) {
            if (tuple.getScore() != null) {
                timeline.add(tuple.getScore().longValue());
            }
        }

        Map<Long, Integer> queueByEpoch = new HashMap<>();
        int queue = 1;
        for (Long epoch : timeline) {
            queueByEpoch.put(epoch, queue++);
        }

        for (ZSetOperations.TypedTuple<String> tuple : tuples) {
            String slotId = tuple.getValue();
            Double score = tuple.getScore();
            if (slotId != null && score != null) {
                int q = queueByEpoch.getOrDefault(score.longValue(), 1);
                redis.opsForHash().put(SLOT_HASH + slotId, "queueNumber", String.valueOf(q));
            }
        }
    }

    public void removeExpiredSlots() {
        double now = toEpoch(LocalDateTime.now(ZONE));
        Set<String> roomIds = redis.opsForSet().members(ROOMS_KEY);
        if (roomIds == null || roomIds.isEmpty()) return;
        int removed = 0;
        for (String roomId : roomIds) {
            String zsetKey = ROOM_ZSET + roomId;
            Set<String> expired = redis.opsForZSet().rangeByScore(zsetKey, Double.NEGATIVE_INFINITY, now);
            if (expired != null && !expired.isEmpty()) {
                redis.delete(expired.stream().map(id -> SLOT_HASH + id).toList());
                redis.opsForZSet().removeRangeByScore(zsetKey, Double.NEGATIVE_INFINITY, now);
                removed += expired.size();
            }
            Long remaining = redis.opsForZSet().zCard(zsetKey);
            if (remaining == null || remaining == 0) {
                redis.opsForSet().remove(ROOMS_KEY, roomId);
            }
        }
        if (removed > 0) log.info("Removed {} expired slots", removed);
    }

    public Map<String, List<SlotResponse>> getSlotsByDepartmentAndDateRange(
            LocalDate startDate,
            LocalDate endDate,
            UUID departmentId
    ) {
        if (departmentId == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        if (startDate == null) {
            startDate = LocalDate.now(ZONE);
        }
        if (endDate == null) {
            endDate = startDate;
        }
        if (endDate.isBefore(startDate)) {
            LocalDate tmp = startDate;
            startDate = endDate;
            endDate = tmp;
        }

        Set<String> roomIds = redis.opsForSet().members(ROOMS_KEY);
        if (roomIds == null || roomIds.isEmpty()) {
            return Collections.emptyMap();
        }

        double minScore = toEpoch(startDate.atStartOfDay());
        double maxScore = toEpoch(endDate.atTime(LocalTime.MAX));

        Set<String> matchedSlotIds = new HashSet<>();
        for (String roomId : roomIds) {
            Set<String> ids = redis.opsForZSet().rangeByScore(ROOM_ZSET + roomId, minScore, maxScore);
            if (ids != null && !ids.isEmpty()) {
                matchedSlotIds.addAll(ids);
            }
        }

        if (matchedSlotIds.isEmpty()) {
            return Collections.emptyMap();
        }

        String targetDeptIdStr = departmentId.toString();
        List<AppointmentSlot> slots = new ArrayList<>();

        for (String slotId : matchedSlotIds) {
            Map<Object, Object> h = redis.opsForHash().entries(SLOT_HASH + slotId);
            if (h == null || h.isEmpty()) {
                continue;
            }
            String slotDeptId = (String) h.get("departmentId");
            if (!targetDeptIdStr.equalsIgnoreCase(slotDeptId)) {
                continue;
            }
            AppointmentStatus status = resolveSlotStatus(h);
            AppointmentSlot slot = appointmentMapper.toAppointmentSlot(h, status);
            if (slot != null) {
                slots.add(slot);
            }
        }

        // Group by shiftType and eliminate duplicate times (prioritize AVAILABLE status)
        Map<String, Map<LocalDateTime, AppointmentSlot>> grouped = new LinkedHashMap<>();
        grouped.put("MORNING", new TreeMap<>());
        grouped.put("AFTERNOON", new TreeMap<>());
        grouped.put("EVENING", new TreeMap<>());

        for (AppointmentSlot slot : slots) {
            String shift = slot.getShiftType();
            if (shift == null || shift.isBlank()) {
                shift = resolveShiftType(slot.getStartTime());
            }
            grouped.computeIfAbsent(shift, k -> new TreeMap<>());

            Map<LocalDateTime, AppointmentSlot> shiftMap = grouped.get(shift);
            AppointmentSlot existing = shiftMap.get(slot.getStartTime());
            if (existing == null) {
                shiftMap.put(slot.getStartTime(), slot);
            } else if (slot.getStatus() == AppointmentStatus.AVAILABLE && existing.getStatus() != AppointmentStatus.AVAILABLE) {
                shiftMap.put(slot.getStartTime(), slot);
            }
        }

        Map<String, List<SlotResponse>> result = new LinkedHashMap<>();
        for (Map.Entry<String, Map<LocalDateTime, AppointmentSlot>> entry : grouped.entrySet()) {
            if (!entry.getValue().isEmpty()) {
                List<SlotResponse> slotResponses = entry.getValue().values().stream()
                        .map(slot -> SlotResponse.builder()
                                .startTime(slot.getStartTime())
                                .endTime(slot.getEndTime())
                                .build())
                        .toList();
                result.put(entry.getKey(), slotResponses);
            }
        }
        return result;
    }

    public List<DoctorResponse> getDoctorsBySlot(
            LocalDateTime startTime,
            LocalDateTime endTime,
            UUID departmentId
    ) {
        if (departmentId == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        if (startTime == null) {
            throw new AppException(ErrorCode.SLOT_NOT_FOUND);
        }
        Set<String> roomIds = redis.opsForSet().members(ROOMS_KEY);
        if (roomIds == null || roomIds.isEmpty()) {
            return Collections.emptyList();
        }
        double score = toEpoch(startTime);
        String targetDeptIdStr = departmentId.toString();
        Map<UUID, SlotDoctorInfo> doctorSlotMap = new HashMap<>();
        for (String roomId : roomIds) {
            Set<String> slotIds = redis.opsForZSet().rangeByScore(ROOM_ZSET + roomId, score, score);
            if (slotIds == null || slotIds.isEmpty()) {
                continue;
            }
            for (String slotId : slotIds) {
                Map<Object, Object> h = redis.opsForHash().entries(SLOT_HASH + slotId);
                if (h == null || h.isEmpty()) {
                    continue;
                }
                String slotDeptId = (String) h.get("departmentId");
                if (!targetDeptIdStr.equalsIgnoreCase(slotDeptId)) {
                    continue;
                }
                if (endTime != null) {
                    String slotEndStr = (String) h.get("endTime");
                    if (slotEndStr != null) {
                        LocalDateTime slotEnd = LocalDateTime.parse(slotEndStr);
                        if (!slotEnd.isEqual(endTime)) {
                            continue;
                        }
                    }
                }
                String doctorIdStr = (String) h.get("doctorId");
                if (doctorIdStr == null || doctorIdStr.isBlank()) {
                    continue;
                }
                UUID doctorId = UUID.fromString(doctorIdStr);
                AppointmentStatus status = resolveSlotStatus(h);
                SlotDoctorInfo prev = doctorSlotMap.get(doctorId);
                if (prev == null || (status == AppointmentStatus.AVAILABLE && prev.status() != AppointmentStatus.AVAILABLE)) {
                    doctorSlotMap.put(doctorId, new SlotDoctorInfo(slotId, status));
                }
            }
        }

        if (doctorSlotMap.isEmpty()) {
            return Collections.emptyList();
        }

        List<Doctor> doctors = doctorRepository.findAllByIdWithUserAndDepartment(doctorSlotMap.keySet());
        List<DoctorResponse> responses = new ArrayList<>();

        for (Doctor doctor : doctors) {
            DoctorResponse resp = doctorMapper.toDoctorResponse(doctor);
            SlotDoctorInfo info = doctorSlotMap.get(doctor.getUserId());
            if (info != null) {
                resp.setSlotId(info.slotId());
                resp.setSlotStatus(info.status());
            }
            responses.add(resp);
        }

        responses.sort(Comparator
                .comparing((DoctorResponse d) -> d.getSlotStatus() == AppointmentStatus.AVAILABLE ? 0 : 1)
                .thenComparing(d -> d.getFullName() != null ? d.getFullName() : ""));

        return responses;
    }

    public AppointmentDetailResponse getAppointmentBySlotId(String slotId) {
        return getAppointmentBySlotId(slotId, null, false);
    }

    public AppointmentDetailResponse getAppointmentBySlotId(String slotId, UUID callerUserId, boolean enforcePatientOwnership) {
        if (slotId == null || slotId.isBlank()) {
            throw new AppException(ErrorCode.SLOT_NOT_FOUND);
        }
        String slotKey = SLOT_HASH + slotId;
        Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
        if (slotData == null || slotData.isEmpty()) {
            throw new AppException(ErrorCode.SLOT_NOT_FOUND);
        }

        if (enforcePatientOwnership) {
            if (callerUserId == null) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }
            Object appointmentIdObj = slotData.get("appointmentId");
            if (appointmentIdObj != null && !appointmentIdObj.toString().isBlank()) {
                Appointment linked = appointmentRepository.findById(UUID.fromString(appointmentIdObj.toString())).orElse(null);
                if (linked != null) {
                    UUID ownerId = linked.getPatient() != null ? linked.getPatient().getUserId() : null;
                    if (!callerUserId.equals(ownerId)) {
                        throw new AppException(ErrorCode.FORBIDDEN);
                    }
                }
            } else {
                Object lockedByObj = slotData.get("lockedByPatientId");
                if (lockedByObj != null && !lockedByObj.toString().isBlank()
                        && !callerUserId.toString().equals(lockedByObj.toString())) {
                    throw new AppException(ErrorCode.FORBIDDEN);
                }
            }
        }

        String startTimeStr = (String) slotData.get("startTime");
        String endTimeStr = (String) slotData.get("endTime");
        if (startTimeStr == null || endTimeStr == null) {
            throw new AppException(ErrorCode.SLOT_NOT_FOUND);
        }

        LocalDateTime startDateTime = LocalDateTime.parse(startTimeStr);
        LocalDateTime endDateTime = LocalDateTime.parse(endTimeStr);

        String doctorName = (String) slotData.get("doctorName");
        String departmentName = (String) slotData.get("departmentName");
        String roomName = (String) slotData.get("roomName");
        String queueNumber = (String) slotData.get("queueNumber");

        if (doctorName == null || departmentName == null) {
            String doctorIdStr = (String) slotData.get("doctorId");
            if (doctorIdStr != null && !doctorIdStr.isBlank()) {
                try {
                    UUID doctorId = UUID.fromString(doctorIdStr);
                    Doctor doctor = doctorRepository.findByIdWithUserAndDepartment(doctorId).orElse(null);
                    if (doctor != null) {
                        if (doctorName == null && doctor.getUser() != null) {
                            doctorName = doctor.getUser().getFullName();
                            redis.opsForHash().put(slotKey, "doctorName", doctorName);
                        }
                        if (departmentName == null && doctor.getDepartment() != null) {
                            departmentName = doctor.getDepartment().getDepartmentName();
                            redis.opsForHash().put(slotKey, "departmentName", departmentName);
                        }
                    }
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid doctor UUID format in slot {}: {}", slotId, doctorIdStr);
                }
            }
        }

        if (roomName == null) {
            String scheduleIdStr = (String) slotData.get("scheduleId");
            if (scheduleIdStr != null && !scheduleIdStr.isBlank()) {
                try {
                    UUID scheduleId = UUID.fromString(scheduleIdStr);
                    ScheduleAssignment schedule = scheduleRepository.findByIdWithDetails(scheduleId).orElse(null);
                    if (schedule != null && schedule.getRoom() != null) {
                        roomName = schedule.getRoom().getRoomName();
                        redis.opsForHash().put(slotKey, "roomName", roomName);
                    }
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid schedule UUID format in slot {}: {}", slotId, scheduleIdStr);
                }
            }
        }

        return AppointmentDetailResponse.builder()
                .doctorName(doctorName)
                .departmentName(departmentName)
                .roomName(roomName)
                .queueNumber(queueNumber)
                .startTime(startDateTime.toLocalTime())
                .endTime(endDateTime.toLocalTime())
                .date(startDateTime.toLocalDate())
                .build();
    }

    /**
     * Latest appointment (by start time) scheduled today for one patient plus the number of that
     * patient's appointments scheduled today. Appointments on other days are never returned or counted.
     */
    @Transactional(readOnly = true)
    public TodayAppointmentResponse getTodayAppointmentSummary(UUID patientId) {
        LocalDate today = LocalDate.now(ZONE);
        LocalDateTime from = today.atStartOfDay();
        LocalDateTime to = today.plusDays(1).atStartOfDay();
        AppointmentResponse latest = appointmentRepository
                .findFirstByPatient_UserIdAndStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTimeDesc(
                        patientId, from, to)
                .map(appointmentMapper::toAppointmentResponse)
                .orElse(null);
        long total = appointmentRepository.countByPatient_UserIdAndStartTimeGreaterThanEqualAndStartTimeLessThan(patientId, from, to);
        return TodayAppointmentResponse.builder()
                .latestAppointment(latest)
                .totalToday(total)
                .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> getListAppointment(PageRequest request) {
        Map<String, String> filters = request.getFilters() != null
                ? request.getFilters() : Collections.emptyMap();
        UUID patientId = null;
        String patientIdStr = filters.get("patientId");
        if (!isBlank(patientIdStr)) {
            try {
                patientId = UUID.fromString(patientIdStr.trim());
            } catch (IllegalArgumentException ignored) {
            }
        }
        return queryAppointmentPage(request, patientId);
    }

    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> getListAppointmentByPatient(PageRequest request, UUID patientId) {
        return queryAppointmentPage(request, patientId);
    }

    private PageResponse<AppointmentResponse> queryAppointmentPage(PageRequest request, UUID patientId) {
        Map<String, String> filters = request.getFilters() != null
                ? request.getFilters() : Collections.emptyMap();
        String doctorName = !isBlank(request.getSearch())
                ? request.getSearch().trim()
                : (!isBlank(filters.get("doctorName")) ? filters.get("doctorName").trim() : null);
        String statusStr = resolveFilterStatus(filters.get("status"));
        Sort.Direction direction = "ASC".equalsIgnoreCase(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "start_time"));
        Page<Appointment> page = appointmentRepository.findAllWithFilter(
                doctorName, statusStr, patientId, pageable);
        List<Appointment> appointments = page.getContent();
        if (!appointments.isEmpty()) {
            List<UUID> ids = appointments.stream().map(Appointment::getAppointmentId).toList();
            List<Appointment> detailed = appointmentRepository.findAllByIdsWithDetails(ids);
            if (detailed != null && !detailed.isEmpty()) {
                Map<UUID, Appointment> detailedById = detailed.stream()
                        .collect(Collectors.toMap(Appointment::getAppointmentId, Function.identity(), (a1, a2) -> a1));
                appointments = appointments.stream()
                        .map(a -> detailedById.getOrDefault(a.getAppointmentId(), a))
                        .toList();
            }
        }
        return PageResponse.from(page, appointmentMapper.toAppointmentResponseList(appointments),
                appointmentRepository.count());
    }

    @Transactional(readOnly = true)
    public AppointmentDetailResponse getAppointmentById(UUID appointmentId) {
        return getAppointmentById(appointmentId, null, false);
    }

    @Transactional(readOnly = true)
    public AppointmentDetailResponse getAppointmentById(UUID appointmentId, UUID callerUserId, boolean enforcePatientOwnership) {
        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
                .or(() -> appointmentRepository.findById(appointmentId))
                .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));
        if (enforcePatientOwnership) {
            UUID ownerId = appointment.getPatient() != null ? appointment.getPatient().getUserId() : null;
            if (callerUserId == null || !callerUserId.equals(ownerId)) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }
        }
        AppointmentDetailResponse response = appointmentMapper.toAppointmentDetailResponse(appointment);
        response.setConsultationFee(defaultAmount) ;
        return response;
    }

    private String resolveFilterStatus(String rawStatus) {
        if (isBlank(rawStatus) || "ALL".equalsIgnoreCase(rawStatus.trim())) {
            return null;
        }
        return rawStatus.trim().toUpperCase(Locale.ROOT);
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    @Transactional(readOnly = true)
    public boolean isBooked(String slotId) {
        if (slotId == null || slotId.isBlank()) {
            throw new AppException(ErrorCode.SLOT_NOT_FOUND);
        }
        String slotKey = SLOT_HASH + slotId;
        Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
        if (slotData == null || slotData.isEmpty()) {
            throw new AppException(ErrorCode.SLOT_NOT_FOUND);
        }
        String appointmentIdStr = (String) slotData.get("appointmentId");
        if (appointmentIdStr != null && !appointmentIdStr.isBlank()) {
            return appointmentRepository.findById(UUID.fromString(appointmentIdStr))
                    .map(appointment -> AppointmentStatus.BOOKED.equals(appointment.getStatus()))
                    .orElse(false);
        }
        return AppointmentStatus.BOOKED.equals(resolveSlotStatus(slotData));
    }

    /**
     * Closes a visit that the doctor already completed.
     *
     * <p>Closing is the final state: after it, nobody can close the visit again and the
     * patient may pick a payment method. The actor is recorded so it is always known
     * whether the patient closed it or a cashier did it on their behalf.</p>
     */
    @Transactional
    public AppointmentDetailResponse confirmClosure(UUID appointmentId, UUID actorUserId, boolean isCashier) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));

        if (appointment.getStatus() == AppointmentStatus.CLOSED) {
            throw new AppException(ErrorCode.APPOINTMENT_ALREADY_CLOSED);
        }
        if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
            throw new AppException(ErrorCode.APPOINTMENT_NOT_COMPLETED);
        }

        // A patient may only close their own visit.
        if (!isCashier) {
            UUID ownerId = appointment.getPatient() != null ? appointment.getPatient().getUserId() : null;
            if (!actorUserId.equals(ownerId)) {
                throw new AppException(ErrorCode.RECORD_ACCESS_DENIED);
            }
        }

        appointment.setStatus(AppointmentStatus.CLOSED);
        appointment.setPatientConfirmedAt(LocalDateTime.now());
        appointment.setConfirmedBy(actorUserId);
        Appointment saved = appointmentRepository.save(appointment);
        log.info("Visit closed id={}, by {} ({})", appointmentId, actorUserId,
                isCashier ? "cashier" : "patient");
        return appointmentMapper.toAppointmentDetailResponse(saved);
    }

    @Deprecated
    public List<AppointmentSlot> getSlotsByRoom(UUID roomId) {
        Set<String> ids = redis.opsForZSet().range(ROOM_ZSET + roomId, 0, -1);
        if (ids == null) return List.of();
        return ids.stream().map(id -> {
            Map<Object, Object> h = redis.opsForHash().entries(SLOT_HASH + id);
            if (h.isEmpty()) return null;
            AppointmentStatus status = resolveSlotStatus(h);
            return appointmentMapper.toAppointmentSlot(h, status);
        }).filter(Objects::nonNull).toList();
    }

    private String resolveShiftType(LocalDateTime startTime) {
        LocalTime time = startTime.toLocalTime();
        if (time.isBefore(LocalTime.of(12, 0))) {
            return "MORNING";
        } else if (time.isBefore(LocalTime.of(17, 0))) {
            return "AFTERNOON";
        } else {
            return "EVENING";
        }
    }

    private record SlotDoctorInfo(String slotId, AppointmentStatus status) {}

    private double toEpoch(LocalDateTime t) {
        return t.atZone(ZONE).toEpochSecond();
    }
}