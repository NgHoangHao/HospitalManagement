package com.example.HospitalBE.invoice.scheduler;

import com.example.HospitalBE.invoice.service.InvoicePaymentService;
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
public class InvoicePollingScheduler {

    private final InvoicePaymentService invoicePaymentService;
    private final ThreadPoolTaskScheduler taskScheduler;

    @EventListener(ApplicationReadyEvent.class)
    public void initInvoicePolling() {
        log.info("Starting smart polling loop for invoice payment reconciliation...");
        scheduleNextPoll(10);
    }

    private void poll() {
        long nextDelaySeconds = 60;
        try {
            long pendingCount = invoicePaymentService.countPendingInvoicesToday();
            log.info(String.valueOf(pendingCount));
            if (pendingCount > 0) {
                log.info("Detected {} PENDING invoice(s) today. Starting MBBank reconciliation cycle...", pendingCount);

                int paidCount = invoicePaymentService.checkAndReconcileInvoicePayments();

                long remainingPending = invoicePaymentService.countPendingInvoicesToday();
                nextDelaySeconds = (remainingPending > 0) ? 10 : 60;

                log.info("Invoice reconciliation completed. Paid: {}, Remaining pending: {}. Next cycle in: {}s.",
                        paidCount, remainingPending, nextDelaySeconds);
            } else {
                log.info("No PENDING invoices today. Next check in 60s.");
                nextDelaySeconds = 60;
            }
        } catch (Exception e) {
            log.error("Error during invoice polling cycle: {}. Will retry in 30 seconds...", e.getMessage(), e);
            nextDelaySeconds = 30;
        } finally {
            scheduleNextPoll(nextDelaySeconds);
        }
    }

    private void scheduleNextPoll(long delaySeconds) {
        taskScheduler.schedule(this::poll, Instant.now().plusSeconds(delaySeconds));
    }
}
