package com.example.HospitalBE.invoice;

import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.invoice.service.InvoicePaymentService;
import com.example.HospitalBE.payment.entity.Payment;
import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.example.HospitalBE.payment.enums.PaymentStatus;
import com.example.HospitalBE.payment.repository.PaymentRepository;
import com.example.HospitalBE.utils.PayOSService;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentLink;
import com.example.HospitalBE.utils.dto.payos.PayOSWebhookData;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.HashOperations;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("InvoicePaymentService PayOS webhook")
class InvoicePaymentServiceTest {

    @Mock private InvoiceRepository invoiceRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private PayOSService payOSService;
    @Mock private StringRedisTemplate redis;
    @Mock private HashOperations<String, Object, Object> hashOps;

    @InjectMocks private InvoicePaymentService invoicePaymentService;

    private UUID invoiceId;
    private Invoice pendingInvoice;

    @BeforeEach
    void setUp() {
        lenient().when(redis.opsForHash()).thenReturn(hashOps);
        invoiceId = UUID.randomUUID();
        pendingInvoice = Invoice.builder()
                .invoiceId(invoiceId)
                .invoiceCode("INV-2026-000001")
                .totalAmount(new BigDecimal("150000"))
                .grandTotal(new BigDecimal("150000"))
                .status(InvoiceStatus.PENDING)
                .build();
    }

    @Test
    void createOrGetPaymentQrUrl_CreatesNewPayOSLinkAndCaches() {
        when(hashOps.entries("invoice:payos:link:" + invoiceId)).thenReturn(Collections.emptyMap());
        when(payOSService.createPaymentLink(anyLong(), eq(150000L), anyString(), any(), any(), isNull()))
                .thenAnswer(inv -> PayOSPaymentLink.builder()
                        .orderCode(inv.getArgument(0))
                        .amount(150000L)
                        .description(inv.getArgument(2))
                        .checkoutUrl("https://pay.payos.vn/web/inv1")
                        .bin("970422")
                        .accountNumber("0364663858")
                        .accountName("HOSPITAL")
                        .build());

        String qrUrl = invoicePaymentService.createOrGetPaymentQrUrl(pendingInvoice, 150000L);

        assertNotNull(qrUrl);
        assertTrue(qrUrl.startsWith("https://img.vietqr.io/image/970422-0364663858-compact2.png?amount=150000"));
        verify(hashOps).putAll(startsWith("invoice:payos:order:"), anyMap());
        verify(hashOps).putAll(eq("invoice:payos:link:" + invoiceId), anyMap());
    }

    @Test
    void createOrGetPaymentQrUrl_ReusesCachedQrForSameAmount() {
        Map<Object, Object> cached = new HashMap<>();
        cached.put("orderCode", "1766300000000111");
        cached.put("amount", "150000");
        cached.put("qrCodeUrl", "https://img.vietqr.io/image/cached.png");
        when(hashOps.entries("invoice:payos:link:" + invoiceId)).thenReturn(cached);

        String qrUrl = invoicePaymentService.createOrGetPaymentQrUrl(pendingInvoice, 150000L);

        assertEquals("https://img.vietqr.io/image/cached.png", qrUrl);
        verifyNoInteractions(payOSService);
    }

    @Test
    void handlePayOSWebhook_PaidOrderMarksInvoicePaid() {
        long orderCode = 1766300000000222L;
        Map<Object, Object> order = Map.of("invoiceId", invoiceId.toString(), "amount", "150000");
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(orderCode)
                .amount(150000L)
                .reference("FT26290270668943")
                .code("00")
                .build());
        when(hashOps.entries("invoice:payos:order:" + orderCode)).thenReturn(order);
        when(paymentRepository.existsByTransactionId("FT26290270668943")).thenReturn(false);
        when(invoiceRepository.findById(invoiceId)).thenReturn(Optional.of(pendingInvoice));
        when(invoiceRepository.sumSuccessfulPaymentsForInvoice(invoiceId)).thenReturn(BigDecimal.ZERO);

        boolean handled = invoicePaymentService.handlePayOSWebhook("raw-body");

        assertTrue(handled);
        assertEquals(InvoiceStatus.PAID, pendingInvoice.getStatus());
        verify(invoiceRepository).save(pendingInvoice);

        ArgumentCaptor<Payment> paymentCaptor = ArgumentCaptor.forClass(Payment.class);
        verify(paymentRepository).save(paymentCaptor.capture());
        Payment saved = paymentCaptor.getValue();
        assertEquals(PaymentStatus.SUCCESS, saved.getStatus());
        assertEquals(PaymentMethod.BANK_TRANSFER, saved.getPaymentMethod());
        assertEquals("FT26290270668943", saved.getTransactionId());
        assertEquals(BigDecimal.valueOf(150000L), saved.getAmount());
        assertTrue(saved.isSuccess());
        verify(redis).delete("invoice:payos:link:" + invoiceId);
    }

    @Test
    void handlePayOSWebhook_UnderpaidOrderMarksInvoiceFailed() {
        long orderCode = 1766300000000333L;
        Map<Object, Object> order = Map.of("invoiceId", invoiceId.toString(), "amount", "150000");
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(orderCode)
                .amount(50000L)
                .reference("FT-UNDERPAID")
                .code("00")
                .build());
        when(hashOps.entries("invoice:payos:order:" + orderCode)).thenReturn(order);
        when(paymentRepository.existsByTransactionId("FT-UNDERPAID")).thenReturn(false);
        when(invoiceRepository.findById(invoiceId)).thenReturn(Optional.of(pendingInvoice));
        when(invoiceRepository.sumSuccessfulPaymentsForInvoice(invoiceId)).thenReturn(BigDecimal.ZERO);

        boolean handled = invoicePaymentService.handlePayOSWebhook("raw-body");

        assertTrue(handled);
        assertEquals(InvoiceStatus.FAILED, pendingInvoice.getStatus());
        verify(invoiceRepository).save(pendingInvoice);

        ArgumentCaptor<Payment> paymentCaptor = ArgumentCaptor.forClass(Payment.class);
        verify(paymentRepository).save(paymentCaptor.capture());
        assertEquals(PaymentStatus.FAILED, paymentCaptor.getValue().getStatus());
        assertFalse(paymentCaptor.getValue().isSuccess());
    }

    @Test
    void handlePayOSWebhook_DuplicateTransactionIsIdempotent() {
        long orderCode = 1766300000000444L;
        Map<Object, Object> order = Map.of("invoiceId", invoiceId.toString(), "amount", "150000");
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(orderCode)
                .amount(150000L)
                .reference("FT-DUP")
                .code("00")
                .build());
        when(hashOps.entries("invoice:payos:order:" + orderCode)).thenReturn(order);
        when(paymentRepository.existsByTransactionId("FT-DUP")).thenReturn(true);

        boolean handled = invoicePaymentService.handlePayOSWebhook("raw-body");

        assertTrue(handled);
        verify(invoiceRepository, never()).save(any());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    void handlePayOSWebhook_UnknownOrderReturnsFalse() {
        when(payOSService.verifyWebhook("raw-body")).thenReturn(PayOSWebhookData.builder()
                .orderCode(999L)
                .amount(2000L)
                .code("00")
                .build());
        when(hashOps.entries("invoice:payos:order:999")).thenReturn(Collections.emptyMap());

        boolean handled = invoicePaymentService.handlePayOSWebhook("raw-body");

        assertFalse(handled);
        verify(invoiceRepository, never()).save(any());
        verify(paymentRepository, never()).save(any());
    }
}
