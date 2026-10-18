package com.example.HospitalBE.appointment.service;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.shift.entity.Shift;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AppointmentService {

    private static final int SLOT_MINUTES = 15;
    private static final int DAYS_AHEAD = 3; // hôm nay + 2 ngày tiếp theo
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private static final String ROOMS_KEY = "appointment:slots:rooms";          // SET các roomId đang có slot
    private static final String ROOM_ZSET = "appointment:slots:room:";          // ZSET: member=slotId, score=startTime epoch
    private static final String SLOT_HASH = "appointment:slot:";                // HASH: chi tiết slot
    private static final String LOCKED_SLOTS_ZSET = "appointment:slots:locked"; // ZSET: member=slotId, score=expireEpochSecond
    private static final String LOCK_SLOT_PREFIX = "lock:slot:";                // Redisson lock key

    private static final long PAYMENT_TIMEOUT_MINUTES = 5;                      // Thời gian chờ thanh toán online: 5 phút
    private static final long DISTRIBUTED_LOCK_WAIT_SECONDS = 3;               // Thời gian chờ lấy khóa phân tán
    private static final long DISTRIBUTED_LOCK_LEASE_SECONDS = 30;             // Khóa phân tán tự nhả sau 30s nếu crash

    private final ScheduleAssigmentRepository scheduleRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final StringRedisTemplate redis;
    private final RedissonClient redissonClient;

    @Transactional(readOnly = true)
    public void generateSlots() {
        LocalDate from = LocalDate.now(ZONE);
        LocalDate to = from.plusDays(DAYS_AHEAD - 1);

        List<ScheduleAssignment> schedules = scheduleRepository
                .findForSlotGeneration(AssignmentType.ROOM_ASSIGNED, from, to);
        Map<UUID, Set<LocalDate>> touched = new HashMap<>();
        int created = 0;

        for (ScheduleAssignment schedule : schedules) {
            created += createSlotsForSchedule(schedule, touched);
        }
        touched.forEach((roomId, dates) ->
                dates.forEach(date -> reassignQueueNumbers(roomId, date)));
        log.info("Generated {} slots from {} schedules ({} -> {})",
                created, schedules.size(), from, to);
    }

    private int createSlotsForSchedule(ScheduleAssignment schedule, Map<UUID, Set<LocalDate>> touched) {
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
            Long existing = redis.opsForZSet().count(zsetKey, score, score);
            if (existing != null && existing > 0) {
                continue;
            }
            String slotId = schedule.getId() + ":" + (long) score;
            Map<String, String> data = new HashMap<>();
            data.put("slotId", slotId);
            data.put("scheduleId", schedule.getId().toString());
            data.put("roomId", roomId.toString());
            data.put("doctorId", schedule.getDoctor().getUserId().toString());
            data.put("departmentId", schedule.getDepartment().getDepartmentId().toString());
            data.put("startTime", start.toString());
            data.put("endTime", end.toString());
            data.put("queueNumber", "0");
            // Thêm field AppointmentStatus mặc định là AVAILABLE
            data.put("status", AppointmentStatus.AVAILABLE.name());
            data.put("appointmentStatus", AppointmentStatus.AVAILABLE.name());

            redis.opsForHash().putAll(SLOT_HASH + slotId, data);
            redis.opsForZSet().add(zsetKey, slotId, score);
            redis.opsForSet().add(ROOMS_KEY, roomId.toString());
            touched.computeIfAbsent(roomId, k -> new HashSet<>()).add(start.toLocalDate());
            created++;
        }
        return created;
    }

    /**
     * Khóa slot khi user đầu tiên book slot bằng khóa phân tán (lease time 30s).
     * Trạng thái slot chuyển thành LOCKED.
     * User thứ 2 khi book nếu status là LOCKED (hoặc đang bị lock) sẽ nhận Exception.
     * Cho phép thanh toán trong 5 phút; nếu sau 5 phút không thanh toán sẽ trả status về AVAILABLE.
     */
    public BookSlotResponse bookSlot(BookSlotRequest request) {
        String slotId = request.getSlotId();
        UUID patientId = request.getPatientId();
        String lockKey = LOCK_SLOT_PREFIX + slotId;
        RLock lock = redissonClient.getLock(lockKey);

        boolean acquired;
        try {
            // Dùng khóa phân tán với lease time 30s
            acquired = lock.tryLock(DISTRIBUTED_LOCK_WAIT_SECONDS, DISTRIBUTED_LOCK_LEASE_SECONDS, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }

        if (!acquired) {
            // Slot đang được xử lý bởi request khác đồng thời
            throw new AppException(ErrorCode.SLOT_ALREADY_LOCKED);
        }

        try {
            String slotKey = SLOT_HASH + slotId;
            Map<Object, Object> slotData = redis.opsForHash().entries(slotKey);
            if (slotData == null || slotData.isEmpty()) {
                throw new AppException(ErrorCode.SLOT_NOT_FOUND);
            }

            AppointmentStatus currentStatus = resolveSlotStatus(slotId, slotData);

            // User thứ 2 khi book nếu status là LOCKED thì trả Exception
            if (currentStatus == AppointmentStatus.LOCKED) {
                throw new AppException(ErrorCode.SLOT_ALREADY_LOCKED);
            }

            if (currentStatus == AppointmentStatus.BOOKED) {
                throw new AppException(ErrorCode.SLOT_ALREADY_BOOKED);
            }

            if (currentStatus != AppointmentStatus.AVAILABLE) {
                throw new AppException(ErrorCode.SLOT_NOT_AVAILABLE);
            }

            // User đầu tiên: chuyển AppointmentStatus thành LOCKED và thiết lập thời hạn thanh toán 5 phút
            long nowMillis = System.currentTimeMillis();
            long lockExpiresAtMillis = nowMillis + TimeUnit.MINUTES.toMillis(PAYMENT_TIMEOUT_MINUTES);
            long lockExpiresAtEpochSecond = (nowMillis / 1000) + (PAYMENT_TIMEOUT_MINUTES * 60);

            redis.opsForHash().put(slotKey, "status", AppointmentStatus.LOCKED.name());
            redis.opsForHash().put(slotKey, "appointmentStatus", AppointmentStatus.LOCKED.name());
            redis.opsForHash().put(slotKey, "lockedByPatientId", patientId.toString());
            redis.opsForHash().put(slotKey, "lockedAt", String.valueOf(nowMillis));
            redis.opsForHash().put(slotKey, "lockExpiresAt", String.valueOf(lockExpiresAtMillis));
            if (request.getReason() != null && !request.getReason().isBlank()) {
                redis.opsForHash().put(slotKey, "reason", request.getReason());
            }

            // Đưa vào ZSet để background task tự động hoàn trả AVAILABLE sau 5 phút nếu không thanh toán
            redis.opsForZSet().add(LOCKED_SLOTS_ZSET, slotId, lockExpiresAtEpochSecond);

            LocalDateTime startTime = LocalDateTime.parse((String) slotData.get("startTime"));
            LocalDateTime endTime = LocalDateTime.parse((String) slotData.get("endTime"));
            Integer queueNumber = Integer.valueOf((String) slotData.get("queueNumber"));

            log.info("Slot {} successfully locked by patient {}. Payment expected within {} mins.",
                    slotId, patientId, PAYMENT_TIMEOUT_MINUTES);

            return BookSlotResponse.builder()
                    .slotId(slotId)
                    .status(AppointmentStatus.LOCKED)
                    .patientId(patientId)
                    .startTime(startTime)
                    .endTime(endTime)
                    .queueNumber(queueNumber)
                    .lockExpiresAt(lockExpiresAtMillis)
                    .remainingSeconds(PAYMENT_TIMEOUT_MINUTES * 60)
                    .message("Khóa slot thành công. Vui lòng thanh toán trực tuyến trong 5 phút!")
                    .build();
        } finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    /**
     * Xác nhận thanh toán thành công:
     * - Tạo appointment với AppointmentStatus là BOOKED và add vô DB
     * - Cập nhật status trên Redis thành BOOKED nhưng ĐỂ NGUYÊN SLOT ĐÓ TRÊN REDIS, KHÔNG XÓA KHỎI REDIS.
     */
    @Transactional
    public AppointmentResponse confirmPaymentAndCreateAppointment(ConfirmPaymentRequest request) {
        String slotId = request.getSlotId();
        UUID patientId = request.getPatientId();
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
                    Appointment app = appointmentRepository.findById(UUID.fromString(existingAppointmentId))
                            .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));
                    return mapToAppointmentResponse(app);
                }
                throw new AppException(ErrorCode.SLOT_ALREADY_BOOKED);
            }

            // Kiểm tra trạng thái phải là LOCKED
            if (currentStatus != AppointmentStatus.LOCKED) {
                throw new AppException(ErrorCode.SLOT_PAYMENT_TIMEOUT);
            }

            // Kiểm tra xem đã quá 5 phút chưa
            String lockExpiresAtStr = (String) slotData.get("lockExpiresAt");
            if (lockExpiresAtStr != null && System.currentTimeMillis() > Long.parseLong(lockExpiresAtStr)) {
                // Quá 5 phút ko thanh toán: trả status về AVAILABLE
                redis.opsForHash().put(slotKey, "status", AppointmentStatus.AVAILABLE.name());
                redis.opsForHash().put(slotKey, "appointmentStatus", AppointmentStatus.AVAILABLE.name());
                redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason");
                redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                throw new AppException(ErrorCode.SLOT_PAYMENT_TIMEOUT);
            }

            // Xác thực đúng bệnh nhân đã khóa slot
            String lockedByPatientId = (String) slotData.get("lockedByPatientId");
            if (lockedByPatientId != null && !lockedByPatientId.equals(patientId.toString())) {
                throw new BusinessException("Bệnh nhân không khớp với người đã khóa slot!");
            }

            UUID scheduleId = UUID.fromString((String) slotData.get("scheduleId"));
            ScheduleAssignment schedule = scheduleRepository.findById(scheduleId)
                    .orElseThrow(() -> new AppException(ErrorCode.SCHEDULE_NOT_FOUND));

            Patient patient = patientRepository.findById(patientId)
                    .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

            LocalDateTime startTime = LocalDateTime.parse((String) slotData.get("startTime"));
            LocalDateTime endTime = LocalDateTime.parse((String) slotData.get("endTime"));
            Integer queueNumber = Integer.valueOf((String) slotData.get("queueNumber"));

            String reason = request.getReason();
            if (reason == null || reason.isBlank()) {
                reason = (String) slotData.getOrDefault("reason", "Đặt lịch khám qua hệ thống");
            }

            // Tạo appointment với status = BOOKED và lưu DB
            Appointment appointment = Appointment.builder()
                    .patient(patient)
                    .schedule(schedule)
                    .startTime(startTime)
                    .endTime(endTime)
                    .status(AppointmentStatus.BOOKED)
                    .reason(reason)
                    .queueNumber(queueNumber)
                    .build();

            Appointment savedAppointment = appointmentRepository.save(appointment);

            // Chuyển status trên Redis thành BOOKED nhưng ĐỂ NGUYÊN SLOT ĐÓ TRÊN REDIS (KHÔNG XÓA)
            redis.opsForHash().put(slotKey, "status", AppointmentStatus.BOOKED.name());
            redis.opsForHash().put(slotKey, "appointmentStatus", AppointmentStatus.BOOKED.name());
            redis.opsForHash().put(slotKey, "appointmentId", savedAppointment.getAppointmentId().toString());
            redis.opsForHash().delete(slotKey, "lockedAt", "lockExpiresAt");
            redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);

            log.info("Payment confirmed for slot {}. Created Appointment {} with BOOKED status in DB. Kept slot on Redis.",
                    slotId, savedAppointment.getAppointmentId());

            return mapToAppointmentResponse(savedAppointment);
        } finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    /**
     * Hủy giữ slot thủ công (nếu user hủy trước khi hết 5 phút)
     */
    public void cancelOrReleaseSlot(String slotId, UUID patientId) {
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
                            redis.opsForHash().put(slotKey, "appointmentStatus", AppointmentStatus.AVAILABLE.name());
                            redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason");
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

    /**
     * Quét và hoàn trả status về AVAILABLE nếu sau 5 phút không thanh toán.
     * Được gọi định kỳ bởi Scheduler.
     */
    public void releaseExpiredLockedSlots() {
        double nowEpoch = Instant.now().getEpochSecond();
        Set<String> expiredSlotIds = redis.opsForZSet().rangeByScore(LOCKED_SLOTS_ZSET, 0, nowEpoch);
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
                        String statusStr = (String) redis.opsForHash().get(slotKey, "status");
                        if (AppointmentStatus.LOCKED.name().equals(statusStr)) {
                            redis.opsForHash().put(slotKey, "status", AppointmentStatus.AVAILABLE.name());
                            redis.opsForHash().put(slotKey, "appointmentStatus", AppointmentStatus.AVAILABLE.name());
                            redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason");
                            log.info("Slot {} payment timed out after 5 mins. Reverted status to AVAILABLE", slotId);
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

    private AppointmentStatus resolveSlotStatus(String slotId, Map<Object, Object> h) {
        String statusStr = (String) h.get("status");
        if (statusStr == null) {
            statusStr = (String) h.get("appointmentStatus");
        }
        AppointmentStatus status = statusStr != null ? AppointmentStatus.valueOf(statusStr) : AppointmentStatus.AVAILABLE;

        // Lazy check: nếu trạng thái là LOCKED nhưng đã quá 5 phút thì tự động hoàn trả AVAILABLE
        if (status == AppointmentStatus.LOCKED) {
            String lockExpiresAtStr = (String) h.get("lockExpiresAt");
            if (lockExpiresAtStr != null && System.currentTimeMillis() > Long.parseLong(lockExpiresAtStr)) {
                status = AppointmentStatus.AVAILABLE;
                String slotKey = SLOT_HASH + slotId;
                redis.opsForHash().put(slotKey, "status", AppointmentStatus.AVAILABLE.name());
                redis.opsForHash().put(slotKey, "appointmentStatus", AppointmentStatus.AVAILABLE.name());
                redis.opsForHash().delete(slotKey, "lockedByPatientId", "lockedAt", "lockExpiresAt", "reason");
                redis.opsForZSet().remove(LOCKED_SLOTS_ZSET, slotId);
                log.info("Slot {} lock expired lazily (>5 mins). Reverted status to AVAILABLE", slotId);
            }
        }
        return status;
    }

    private void reassignQueueNumbers(UUID roomId, LocalDate date) {
        String zsetKey = ROOM_ZSET + roomId;
        double min = toEpoch(date.atStartOfDay());
        double max = toEpoch(date.plusDays(1).atStartOfDay()) - 1;
        Set<String> slotIds = redis.opsForZSet().rangeByScore(zsetKey, min, max);
        if (slotIds == null) return;
        int queue = 1;
        for (String slotId : slotIds) {
            redis.opsForHash().put(SLOT_HASH + slotId, "queueNumber", String.valueOf(queue++));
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

    public List<AppointmentSlot> getSlotsByRoom(UUID roomId) {
        Set<String> ids = redis.opsForZSet().range(ROOM_ZSET + roomId, 0, -1);
        if (ids == null) return List.of();
        return ids.stream().map(id -> {
            Map<Object, Object> h = redis.opsForHash().entries(SLOT_HASH + id);
            if (h.isEmpty()) return null;

            AppointmentStatus status = resolveSlotStatus(id, h);

            return AppointmentSlot.builder()
                    .slotId((String) h.get("slotId"))
                    .scheduleId(UUID.fromString((String) h.get("scheduleId")))
                    .roomId(UUID.fromString((String) h.get("roomId")))
                    .doctorId(UUID.fromString((String) h.get("doctorId")))
                    .departmentId(UUID.fromString((String) h.get("departmentId")))
                    .startTime(LocalDateTime.parse((String) h.get("startTime")))
                    .endTime(LocalDateTime.parse((String) h.get("endTime")))
                    .queueNumber(Integer.valueOf((String) h.get("queueNumber")))
                    .status(status)
                    .build();
        }).filter(Objects::nonNull).toList();
    }

    private AppointmentResponse mapToAppointmentResponse(Appointment app) {
        return AppointmentResponse.builder()
                .appointmentId(app.getAppointmentId())
                .patientId(app.getPatient().getUserId())
                .scheduleId(app.getSchedule().getId())
                .startTime(app.getStartTime())
                .endTime(app.getEndTime())
                .status(app.getStatus())
                .queueNumber(app.getQueueNumber())
                .reason(app.getReason())
                .createdAt(app.getCreatedAt())
                .build();
    }

    private double toEpoch(LocalDateTime t) {
        return t.atZone(ZONE).toEpochSecond();
    }
}