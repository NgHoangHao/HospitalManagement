package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.payment.entity.Payment;
import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.example.HospitalBE.payment.enums.PaymentStatus;
import com.example.HospitalBE.payment.repository.PaymentRepository;
import com.example.HospitalBE.utils.PayOSService;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentInfo;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentLink;
import com.example.HospitalBE.utils.dto.payos.PayOSWebhookData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvoicePaymentService {

    private static final String PAYOS_INVOICE_ORDER_PREFIX = "invoice:payos:order:";   // HASH: orderCode -> invoiceId, amount
    private static final String PAYOS_INVOICE_LINK_PREFIX = "invoice:payos:link:";     // HASH: invoiceId -> orderCode, amount, qrCodeUrl, checkoutUrl
    private static final long ORDER_TTL_DAYS = 7;
    private static final long LINK_CACHE_HOURS = 24;

    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final PayOSService payOSService;
    private final StringRedisTemplate redis;
    private final InvoicePaymentEventService invoicePaymentEventService;

    @Value("${payos.invoice-return-url:http://localhost:3000/patient/billing}")
    private String invoiceReturnUrl;

    @Value("${payos.invoice-cancel-url:http://localhost:3000/patient/billing}")
    private String invoiceCancelUrl;

    /**
     * Creates a PayOS payment link for the invoice's remaining balance (or reuses the cached one
     * when the remaining amount has not changed) and returns a VietQR image URL for the frontend.
     */
    public String createOrGetPaymentQrUrl(Invoice invoice, long remainingAmount) {
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
        }
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
        }
        if (remainingAmount <= 0) {
            throw new AppException(ErrorCode.INVOICE_PAYMENT_AMOUNT_INVALID);
        }

        UUID invoiceId = invoice.getInvoiceId();
        String linkKey = PAYOS_INVOICE_LINK_PREFIX + invoiceId;
        Map<Object, Object> cached = redis.opsForHash().entries(linkKey);
        if (cached != null && !cached.isEmpty()) {
            String cachedAmount = (String) cached.get("amount");
            String cachedQr = (String) cached.get("qrCodeUrl");
            if (String.valueOf(remainingAmount).equals(cachedAmount) && cachedQr != null && !cachedQr.isBlank()) {
                return cachedQr;
            }
            // Remaining balance changed (e.g. partial payment recorded): cancel old link quietly
            String oldOrderCode = (String) cached.get("orderCode");
            if (oldOrderCode != null && !oldOrderCode.isBlank()) {
                payOSService.cancelPaymentLinkQuietly(Long.parseLong(oldOrderCode), "Invoice remaining amount updated");
            }
        }

        long orderCode = generateOrderCode();
        String description = buildTransferContent(invoiceId);
        String returnUrl = invoiceReturnUrl + "/" + invoiceId;
        String cancelUrl = invoiceCancelUrl + "/" + invoiceId;

        PayOSPaymentLink link;
        try {
            link = payOSService.createPaymentLink(orderCode, remainingAmount, description, returnUrl, cancelUrl, null);
        } catch (Exception e) {
            log.error("Failed to create PayOS payment link for invoice {}: {}", invoiceId, e.getMessage());
            throw new AppException(ErrorCode.QR_CODE_GENERATION_FAILED);
        }

        String transferContent = link.getDescription() != null ? link.getDescription() : description;
        String qrCodeUrl = PayOSService.buildQrImageUrl(link, remainingAmount, transferContent);
        if (qrCodeUrl == null) {
            throw new AppException(ErrorCode.QR_CODE_GENERATION_FAILED);
        }

        String orderKey = PAYOS_INVOICE_ORDER_PREFIX + orderCode;
        Map<String, String> orderData = new HashMap<>();
        orderData.put("invoiceId", invoiceId.toString());
        orderData.put("amount", String.valueOf(remainingAmount));
        redis.opsForHash().putAll(orderKey, orderData);
        redis.expire(orderKey, ORDER_TTL_DAYS, TimeUnit.DAYS);

        Map<String, String> linkData = new HashMap<>();
        linkData.put("orderCode", String.valueOf(orderCode));
        linkData.put("amount", String.valueOf(remainingAmount));
        linkData.put("qrCodeUrl", qrCodeUrl);
        if (link.getCheckoutUrl() != null) {
            linkData.put("checkoutUrl", link.getCheckoutUrl());
        }
        redis.opsForHash().putAll(linkKey, linkData);
        redis.expire(linkKey, LINK_CACHE_HOURS, TimeUnit.HOURS);

        log.info("Created PayOS payment link for invoiceId={}, orderCode={}, amount={}",
                invoiceId, orderCode, remainingAmount);
        return qrCodeUrl;
    }

    /**
     * Verifies and processes a raw PayOS webhook payload for an invoice payment.
     *
     * @return {@code true} if the webhook was recognized as an invoice order (or ignored non-success),
     *         {@code false} if the orderCode does not belong to an invoice
     */
    @Transactional
    public boolean handlePayOSWebhook(String rawBody) {
        PayOSWebhookData data = payOSService.verifyWebhook(rawBody);
        if (!data.isSuccess()) {
            log.info("PayOS invoice webhook for orderCode={} is not successful (code={}, desc={}). Ignored.",
                    data.getOrderCode(), data.getCode(), data.getDesc());
            return true;
        }
        long amount = data.getAmount() != null ? data.getAmount() : 0L;
        return processPaidOrder(data.getOrderCode(), amount, data.getReference());
    }

    /**
     * Reconciles a paid PayOS order against its invoice. Idempotent by transaction reference.
     *
     * @return {@code true} if the orderCode belonged to an invoice, {@code false} otherwise
     */
    @Transactional
    public boolean processPaidOrder(long orderCode, long paidAmount, String reference) {
        Map<Object, Object> order = redis.opsForHash().entries(PAYOS_INVOICE_ORDER_PREFIX + orderCode);
        if (order == null || order.isEmpty()) {
            return false;
        }
        String invoiceIdStr = (String) order.get("invoiceId");
        if (invoiceIdStr == null || invoiceIdStr.isBlank()) {
            log.warn("PayOS invoice orderCode={} has incomplete mapping {}. Ignored.", orderCode, order);
            return true;
        }

        String refNo = (reference != null && !reference.isBlank()) ? reference.trim() : "PAYOS-" + orderCode;
        if (paymentRepository.existsByTransactionId(refNo)) {
            log.info("PayOS invoice payment refNo={} (orderCode={}) already processed. Ignored.", refNo, orderCode);
            return true;
        }

        UUID invoiceId = UUID.fromString(invoiceIdStr);
        Invoice invoice = invoiceRepository.findById(invoiceId).orElse(null);
        if (invoice == null) {
            log.error("PayOS orderCode={} paid but invoice {} not found. Manual refund required.", orderCode, invoiceId);
            return true;
        }
        if (invoice.getStatus() == InvoiceStatus.PAID
                || invoice.getStatus() == InvoiceStatus.CANCELLED
                || invoice.getStatus() == InvoiceStatus.REFUNDED) {
            log.info("PayOS orderCode={} received for invoice {} already in status {}. Ignored.",
                    orderCode, invoiceId, invoice.getStatus());
            return true;
        }

        BigDecimal baseAmount = invoice.getGrandTotal() != null ? invoice.getGrandTotal() : invoice.getTotalAmount();
        BigDecimal alreadyPaid = invoiceRepository.sumSuccessfulPaymentsForInvoice(invoiceId);
        BigDecimal remaining = (baseAmount != null ? baseAmount : BigDecimal.ZERO)
                .subtract(alreadyPaid != null ? alreadyPaid : BigDecimal.ZERO)
                .max(BigDecimal.ZERO);
        long requiredAmount = remaining.longValue();

        if (paidAmount >= requiredAmount) {
            invoice.setStatus(InvoiceStatus.PAID);
            invoiceRepository.save(invoice);
            Payment payment = Payment.builder()
                    .invoice(invoice)
                    .amount(BigDecimal.valueOf(paidAmount))
                    .paymentMethod(PaymentMethod.BANK_TRANSFER)
                    .transactionId(refNo)
                    .isSuccess(true)
                    .reason("Payment received successfully via PayOS")
                    .status(PaymentStatus.SUCCESS)
                    .build();
            paymentRepository.save(payment);
            redis.delete(PAYOS_INVOICE_LINK_PREFIX + invoiceId);
            log.info("Invoice PAID via PayOS: invoiceId={}, orderCode={}, refNo={}, paidAmount={}, requiredAmount={}",
                    invoiceId, orderCode, refNo, paidAmount, requiredAmount);
            invoicePaymentEventService.notifyStatus(invoiceId, InvoiceStatus.PAID, "Payment received successfully via PayOS");
        } else {
            invoice.setStatus(InvoiceStatus.FAILED);
            invoiceRepository.save(invoice);
            Payment payment = Payment.builder()
                    .invoice(invoice)
                    .amount(BigDecimal.valueOf(paidAmount))
                    .paymentMethod(PaymentMethod.BANK_TRANSFER)
                    .transactionId(refNo)
                    .isSuccess(false)
                    .reason("Insufficient amount. Required: " + requiredAmount + " VND, Received: " + paidAmount + " VND")
                    .status(PaymentStatus.FAILED)
                    .build();
            paymentRepository.save(payment);
            log.warn("Invoice FAILED via PayOS: invoiceId={}, orderCode={}, refNo={}, paidAmount={}, requiredAmount={} (insufficient amount)",
                    invoiceId, orderCode, refNo, paidAmount, requiredAmount);
            invoicePaymentEventService.notifyStatus(
                    invoiceId,
                    InvoiceStatus.FAILED,
                    "Insufficient amount. Required: " + requiredAmount + " VND, Received: " + paidAmount + " VND"
            );
        }
        return true;
    }

    /** Opens an SSE stream for realtime invoice payment updates pushed by the PayOS webhook. */
    @Transactional(readOnly = true)
    public SseEmitter subscribePaymentStatus(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        InvoiceStatus status = invoice.getStatus();
        if (status == InvoiceStatus.PAID || status == InvoiceStatus.CANCELLED || status == InvoiceStatus.FAILED) {
            return invoicePaymentEventService.subscribe(invoiceId, status);
        }
        return invoicePaymentEventService.subscribe(invoiceId, null);
    }

    /**
     * Fallback manual confirmation (e.g. local dev without a public PayOS webhook URL).
     * Returns immediately if already PAID, otherwise checks the PayOS payment link once.
     */
    @Transactional
    public InvoiceStatus confirmPayment(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            return InvoiceStatus.PAID;
        }
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
        }
        String linkKey = PAYOS_INVOICE_LINK_PREFIX + invoiceId;
        Object orderCodeObj = redis.opsForHash().get(linkKey, "orderCode");
        if (orderCodeObj == null || orderCodeObj.toString().isBlank()) {
            throw new BusinessException("No active PayOS payment link found for this invoice. Please reload the QR code.");
        }
        long orderCode = Long.parseLong(orderCodeObj.toString());
        PayOSPaymentInfo info = payOSService.getPaymentLinkInfo(orderCode);
        if (info != null && info.isPaid()) {
            long paid = info.getAmountPaid() != null && info.getAmountPaid() > 0
                    ? info.getAmountPaid()
                    : (info.getAmount() != null ? info.getAmount() : 0L);
            processPaidOrder(orderCode, paid, info.getReference());
            return invoiceRepository.findById(invoiceId)
                    .map(Invoice::getStatus)
                    .orElse(InvoiceStatus.PAID);
        }
        throw new BusinessException("Payment has not been received from PayOS yet. Please try again in a few seconds!");
    }

    /** Best-effort cancellation of any active PayOS link when an invoice is cancelled. */
    public void cancelPaymentLinkQuietly(UUID invoiceId, String reason) {
        String linkKey = PAYOS_INVOICE_LINK_PREFIX + invoiceId;
        Object orderCodeObj = redis.opsForHash().get(linkKey, "orderCode");
        if (orderCodeObj != null && !orderCodeObj.toString().isBlank()) {
            payOSService.cancelPaymentLinkQuietly(Long.parseLong(orderCodeObj.toString()),
                    reason != null && !reason.isBlank() ? reason : "Invoice cancelled");
        }
        redis.delete(linkKey);
        invoicePaymentEventService.notifyStatus(invoiceId, InvoiceStatus.CANCELLED, reason);
    }

    private static String buildTransferContent(UUID invoiceId) {
        return "HD " + invoiceId.toString().substring(0, 8);
    }

    /** Unique PayOS orderCode (must stay below 9007199254740991). */
    private static long generateOrderCode() {
        return System.currentTimeMillis() * 1000 + ThreadLocalRandom.current().nextInt(1000);
    }
}
