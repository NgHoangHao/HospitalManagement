package com.example.HospitalBE.appointment.service;

import com.example.HospitalBE.appointment.dto.response.AppointmentReminderResponse;
import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.utils.EmailService;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ScheduledFuture;

/**
 * Sends a reminder email 24h before the start time of an appointment.
 *
 * <p>A reminder is only created when the appointment is booked at least 24h before its start
 * time. Pending reminders are stored in the Redis ZSET {@code appointment:reminders}
 * (member = appointmentId, score = due time in epoch seconds) and executed on time by a
 * dedicated {@link ThreadPoolTaskScheduler}. Because the scheduler lives in memory, the
 * schedule is rebuilt from Redis when the application starts.</p>
 *
 * <p>The scheduler is intentionally not a Spring bean so it does not replace the shared
 * scheduler used by the {@code @Scheduled} jobs.</p>
 */
@Slf4j
@Service
public class AppointmentReminderService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final String REMINDERS_ZSET = "appointment:reminders";
    private static final Duration REMINDER_BEFORE = Duration.ofHours(24);

    private final StringRedisTemplate redis;
    private final AppointmentRepository appointmentRepository;
    private final EmailService emailService;

    private final ThreadPoolTaskScheduler scheduler;
    private final Map<UUID, ScheduledFuture<?>> futures = new ConcurrentHashMap<>();

    public AppointmentReminderService(StringRedisTemplate redis,
                                      AppointmentRepository appointmentRepository,
                                      EmailService emailService) {
        this.redis = redis;
        this.appointmentRepository = appointmentRepository;
        this.emailService = emailService;
        this.scheduler = new ThreadPoolTaskScheduler();
        this.scheduler.setPoolSize(2);
        this.scheduler.setThreadNamePrefix("appointment-reminder-");
        this.scheduler.setRemoveOnCancelPolicy(true);
        this.scheduler.initialize();
    }

    @PreDestroy
    void shutdown() {
        scheduler.shutdown();
    }

    /**
     * Registers a reminder for a newly booked appointment. Does nothing when the appointment was
     * booked less than 24h before its start time. When called inside a transaction the reminder
     * is registered only after the transaction commits.
     */
    public void scheduleReminder(UUID appointmentId, LocalDateTime startTime) {
        if (appointmentId == null || startTime == null) {
            return;
        }
        LocalDateTime dueAt = startTime.minus(REMINDER_BEFORE);
        if (dueAt.isBefore(LocalDateTime.now(ZONE))) {
            log.info("Skip reminder: appointment booked less than 24h before start id={}", appointmentId);
            return;
        }
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    register(appointmentId, dueAt);
                }
            });
        } else {
            register(appointmentId, dueAt);
        }
    }

    /** Removes the pending reminder of an appointment (e.g. when it is cancelled). */
    public void cancelReminder(UUID appointmentId) {
        if (appointmentId == null) {
            return;
        }
        ScheduledFuture<?> future = futures.remove(appointmentId);
        if (future != null) {
            future.cancel(false);
        }
        redis.opsForZSet().remove(REMINDERS_ZSET, appointmentId.toString());
        log.info("Reminder cancelled id={}", appointmentId);
    }

    /** Rebuilds the in-memory schedule from Redis after a restart. */
    @EventListener(ApplicationReadyEvent.class)
    public void rebuildSchedule() {
        Set<ZSetOperations.TypedTuple<String>> entries =
                redis.opsForZSet().rangeWithScores(REMINDERS_ZSET, 0, -1);
        if (entries == null || entries.isEmpty()) {
            return;
        }
        int restored = 0;
        for (ZSetOperations.TypedTuple<String> entry : entries) {
            if (entry.getValue() == null || entry.getScore() == null) {
                continue;
            }
            try {
                UUID appointmentId = UUID.fromString(entry.getValue());
                Instant dueInstant = Instant.ofEpochSecond(entry.getScore().longValue());
                Instant runAt = dueInstant.isBefore(Instant.now()) ? Instant.now() : dueInstant;
                schedule(appointmentId, runAt);
                restored++;
            } catch (IllegalArgumentException e) {
                log.warn("Invalid reminder entry removed value={}", entry.getValue());
                redis.opsForZSet().remove(REMINDERS_ZSET, entry.getValue());
            }
        }
        log.info("Appointment reminders restored from Redis count={}", restored);
    }

    private void register(UUID appointmentId, LocalDateTime dueAt) {
        Instant dueInstant = dueAt.atZone(ZONE).toInstant();
        redis.opsForZSet().add(REMINDERS_ZSET, appointmentId.toString(), dueInstant.getEpochSecond());
        schedule(appointmentId, dueInstant);
        log.info("Reminder scheduled id={}, dueAt={}", appointmentId, dueAt);
    }

    private void schedule(UUID appointmentId, Instant runAt) {
        ScheduledFuture<?> previous = futures.put(appointmentId,
                scheduler.schedule(() -> run(appointmentId), runAt));
        if (previous != null) {
            previous.cancel(false);
        }
    }

    private void run(UUID appointmentId) {
        futures.remove(appointmentId);
        // Only the instance that removes the entry sends the email, so it is never sent twice.
        Long removed = redis.opsForZSet().remove(REMINDERS_ZSET, appointmentId.toString());
        if (removed == null || removed == 0) {
            return;
        }
        try {
            Optional<Appointment> found = appointmentRepository.findByIdForReminder(appointmentId);
            if (found.isEmpty()) {
                log.warn("Reminder skipped: appointment not found id={}", appointmentId);
                return;
            }
            Appointment appointment = found.get();
            if (appointment.getStatus() != AppointmentStatus.BOOKED
                    || !appointment.getStartTime().isAfter(LocalDateTime.now(ZONE))) {
                log.info("Reminder skipped: appointment no longer upcoming id={}, status={}",
                        appointmentId, appointment.getStatus());
                return;
            }
            AppointmentReminderResponse info = toReminder(appointment);
            if (info.getPatientEmail() == null || info.getPatientEmail().isBlank()) {
                log.warn("Reminder skipped: patient has no email id={}", appointmentId);
                return;
            }
            emailService.sendAppointmentReminderEmail(info);
            log.info("Reminder email sent id={}", appointmentId);
        } catch (Exception e) {
            log.error("Failed to send reminder email id={}: {}", appointmentId, e.getMessage(), e);
        }
    }

    private AppointmentReminderResponse toReminder(Appointment appointment) {
        var schedule = appointment.getSchedule();
        var patientUser = appointment.getPatient().getUser();
        var room = schedule.getRoom();
        return AppointmentReminderResponse.builder()
                .appointmentId(appointment.getAppointmentId())
                .patientEmail(patientUser != null ? patientUser.getEmail() : null)
                .patientName(patientUser != null ? patientUser.getFullName() : null)
                .doctorName(schedule.getDoctor().getUser().getFullName())
                .startTime(appointment.getStartTime())
                .endTime(appointment.getEndTime())
                .roomName(room != null ? room.getRoomName() : null)
                .floor(room != null ? room.getFloor() : null)
                .departmentName(schedule.getDepartment().getDepartmentName())
                .build();
    }
}

