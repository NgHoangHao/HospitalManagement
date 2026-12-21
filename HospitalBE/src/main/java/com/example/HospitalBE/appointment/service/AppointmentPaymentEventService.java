package com.example.HospitalBE.appointment.service;

import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Holds active Server-Sent Events (SSE) streams waiting for appointment payment confirmation.
 * When PayOS calls {@code POST /api/v1/appointments/payos/webhook} and the order is marked paid,
 * {@link #notifyPaid(String, AppointmentResponse)} pushes a {@code paid} event to the waiting client.
 */
@Slf4j
@Service
public class AppointmentPaymentEventService {

    // Slightly longer than the 7-minute slot lock timeout
    private static final long SSE_TIMEOUT_MILLIS = 10 * 60 * 1000L;

    private final Map<String, CopyOnWriteArrayList<SseEmitter>> emittersBySlot = new ConcurrentHashMap<>();

    public SseEmitter subscribe(String slotId, Map<String, Object> alreadyPaidPayload) {
        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MILLIS);

        if (alreadyPaidPayload != null) {
            try {
                emitter.send(SseEmitter.event().name("paid").data(alreadyPaidPayload));
                emitter.complete();
            } catch (IOException e) {
                emitter.completeWithError(e);
            }
            return emitter;
        }

        CopyOnWriteArrayList<SseEmitter> list = emittersBySlot.computeIfAbsent(
                slotId, k -> new CopyOnWriteArrayList<>());
        list.add(emitter);

        Runnable cleanup = () -> removeEmitter(slotId, emitter);
        emitter.onCompletion(cleanup);
        emitter.onTimeout(() -> {
            cleanup.run();
            emitter.complete();
        });
        emitter.onError(ex -> cleanup.run());

        try {
            emitter.send(SseEmitter.event().name("connected").data(Map.of("slotId", slotId)));
        } catch (IOException e) {
            cleanup.run();
            emitter.completeWithError(e);
        }

        return emitter;
    }

    public void notifyPaid(String slotId, AppointmentResponse appointment) {
        List<SseEmitter> emitters = emittersBySlot.remove(slotId);
        if (emitters == null || emitters.isEmpty()) {
            return;
        }

        Map<String, Object> payload = new HashMap<>();
        payload.put("slotId", slotId);
        payload.put("status", "BOOKED");
        if (appointment != null) {
            payload.put("appointmentId", appointment.getAppointmentId());
            payload.put("queueNumber", appointment.getQueueNumber());
        }

        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name("paid").data(payload));
                emitter.complete();
            } catch (Exception e) {
                log.debug("Failed to push SSE paid event for slot {}: {}", slotId, e.getMessage());
                emitter.completeWithError(e);
            }
        }
    }

    private void removeEmitter(String slotId, SseEmitter emitter) {
        CopyOnWriteArrayList<SseEmitter> list = emittersBySlot.get(slotId);
        if (list == null) {
            return;
        }
        list.remove(emitter);
        if (list.isEmpty()) {
            emittersBySlot.remove(slotId, list);
        }
    }
}
