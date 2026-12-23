package com.example.HospitalBE.appointment.controller;

import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.invoice.service.InvoicePaymentService;
import com.example.HospitalBE.utils.PayOSService;
import com.example.HospitalBE.utils.dto.payos.PayOSWebhookData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Receives PayOS payment notifications for appointment bookings (and dispatches to invoices
 * when the same PayOS channel is shared).
 *
 * <p>Public endpoint (PayOS calls it server-to-server); authenticity is guaranteed by the
 * HMAC-SHA256 signature checked with PAYOS_CHECKSUM_KEY. Register
 * {@code https://<public-host>/api/v1/appointments/payos/webhook} in the PayOS dashboard
 * (or via {@code payos.webhook-url}).</p>
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/appointments/payos")
@RequiredArgsConstructor
public class PayOSWebhookController {

    private final PayOSService payOSService;
    private final AppointmentService appointmentService;
    private final InvoicePaymentService invoicePaymentService;

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, Object>> handleWebhook(@RequestBody String rawBody) {
        try {
            PayOSWebhookData data = payOSService.verifyWebhook(rawBody);
            if (!data.isSuccess()) {
                log.info("PayOS webhook for orderCode={} is not successful (code={}, desc={}). Ignored.",
                        data.getOrderCode(), data.getCode(), data.getDesc());
                return ResponseEntity.ok(Map.of("success", true));
            }
            long amount = data.getAmount() != null ? data.getAmount() : 0L;
            if (!invoicePaymentService.processPaidOrder(data.getOrderCode(), amount, data.getReference())) {
                appointmentService.processPaidOrder(data.getOrderCode(), amount, data.getReference());
            }
        } catch (BusinessException e) {
            log.warn("Rejected PayOS webhook: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        } catch (Exception e) {
            // Acknowledge anyway: the payment is still recoverable through confirm-payment.
            log.error("Error while processing PayOS webhook: {}", e.getMessage(), e);
        }
        return ResponseEntity.ok(Map.of("success", true));
    }
}
