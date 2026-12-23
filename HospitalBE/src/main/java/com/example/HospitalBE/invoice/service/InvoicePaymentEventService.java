package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Holds active Server-Sent Events (SSE) streams waiting for invoice payment confirmation.
 * When PayOS calls {@code POST /api/v1/invoices/payos/webhook} and the invoice is settled,
 * {@link #notifyStatus(UUID, InvoiceStatus, String)} pushes the updated status to waiting clients.
 */
@Slf4j
@Service
public class InvoicePaymentEventService {

    private static final long SSE_TIMEOUT_MILLIS = 15 * 60 * 1000L;

    private final Map<UUID, CopyOnWriteArrayList<SseEmitter>> emittersByInvoice = new ConcurrentHashMap<>();

    public SseEmitter subscribe(UUID invoiceId, InvoiceStatus immediateStatus) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MILLIS);

        if (immediateStatus != null) {
            try {
                emitter.send(SseEmitter.event().name("status").data(buildPayload(invoiceId, immediateStatus, null)));
                emitter.complete();
            } catch (IOException e) {
                emitter.completeWithError(e);
            }
            return emitter;
        }

        CopyOnWriteArrayList<SseEmitter> list = emittersByInvoice.computeIfAbsent(
                invoiceId, k -> new CopyOnWriteArrayList<>());
        list.add(emitter);

        Runnable cleanup = () -> removeEmitter(invoiceId, emitter);
        emitter.onCompletion(cleanup);
        emitter.onTimeout(() -> {
            cleanup.run();
            emitter.complete();
        });
        emitter.onError(ex -> cleanup.run());

        try {
            emitter.send(SseEmitter.event().name("connected").data(Map.of("invoiceId", invoiceId.toString())));
        } catch (IOException e) {
            cleanup.run();
            emitter.completeWithError(e);
        }

        return emitter;
    }

    public void notifyStatus(UUID invoiceId, InvoiceStatus status, String message) {
        List<SseEmitter> emitters = emittersByInvoice.remove(invoiceId);
        if (emitters == null || emitters.isEmpty()) {
            return;
        }

        Map<String, Object> payload = buildPayload(invoiceId, status, message);
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name("status").data(payload));
                emitter.complete();
            } catch (Exception e) {
                log.debug("Failed to push SSE invoice status for {}: {}", invoiceId, e.getMessage());
                emitter.completeWithError(e);
            }
        }
    }

    private static Map<String, Object> buildPayload(UUID invoiceId, InvoiceStatus status, String message) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("invoiceId", invoiceId.toString());
        payload.put("status", status.name());
        if (message != null && !message.isBlank()) {
            payload.put("message", message);
        }
        return payload;
    }

    private void removeEmitter(UUID invoiceId, SseEmitter emitter) {
        CopyOnWriteArrayList<SseEmitter> list = emittersByInvoice.get(invoiceId);
        if (list == null) {
            return;
        }
        list.remove(emitter);
        if (list.isEmpty()) {
            emittersByInvoice.remove(invoiceId, list);
        }
    }
}
