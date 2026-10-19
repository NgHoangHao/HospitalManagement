package com.example.HospitalBE.appointment.scheduler;

import com.example.HospitalBE.appointment.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class MBBankPollingScheduler {

    private final AppointmentService appointmentService;
    private final ThreadPoolTaskScheduler taskScheduler;

    @EventListener(ApplicationReadyEvent.class)
    public void initSmartPolling() {
        log.info("Starting smart polling loop for MBBank transactions...");
        scheduleNextPoll(5);
    }

    private void poll() {
        long nextDelaySeconds = 60;
        try {
            long pendingCount = appointmentService.countLockedSlots();
            if (pendingCount > 0) {
                log.info("Detected {} slot(s) waiting for payment (LOCKED). Starting MBBank polling cycle...", pendingCount);
                appointmentService.releaseExpiredLockedSlots();
                appointmentService.checkPendingPaymentsAndConfirm();
                long remainingPending = appointmentService.countLockedSlots();
                nextDelaySeconds = (remainingPending > 0) ? 10 : 60;
                log.info("Polling cycle completed. Remaining pending slots: {}. Next cycle in: {}s.",
                        remainingPending, nextDelaySeconds);
            } else {
                nextDelaySeconds = 60;
            }
        } catch (Exception e) {
            log.error("Error during MBBank polling cycle: {}. Will retry in 10 seconds...", e.getMessage(), e);
            nextDelaySeconds = 10;
        } finally {
            scheduleNextPoll(nextDelaySeconds);
        }
    }

    private void scheduleNextPoll(long delaySeconds) {
        taskScheduler.schedule(this::poll, Instant.now().plusSeconds(delaySeconds));
    }
}
