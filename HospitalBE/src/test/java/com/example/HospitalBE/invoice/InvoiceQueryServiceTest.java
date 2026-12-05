package com.example.HospitalBE.invoice;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.invoice.dto.request.RecordPaymentRequest;
import com.example.HospitalBE.invoice.dto.request.UpdateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.response.InvoiceDetailViewResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceStatsResponse;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.mapper.InvoiceMapper;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.invoice.service.InvoiceQueryService;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.payment.entity.Payment;
import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.example.HospitalBE.payment.enums.PaymentStatus;
import com.example.HospitalBE.payment.repository.PaymentRepository;
import com.example.HospitalBE.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("InvoiceQueryService")
class InvoiceQueryServiceTest {

    @Mock private InvoiceRepository invoiceRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private com.example.HospitalBE.appointment.repository.AppointmentRepository appointmentRepository;
    @Mock private com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService accessService;

    @Spy private InvoiceMapper invoiceMapper = Mappers.getMapper(InvoiceMapper.class);

    @InjectMocks private InvoiceQueryService invoiceQueryService;

    private static final UUID INVOICE_ID = UUID.randomUUID();
    private static final UUID PATIENT_ID = UUID.randomUUID();

    private Invoice invoice;

    @BeforeEach
    void setUp() {
        User user = User.builder()
                .userId(PATIENT_ID)
                .fullName("Jane Patient")
                .phone("0900000000")
                .build();
        Patient patient = Patient.builder().user(user).build();
        patient.setUserId(PATIENT_ID);

        invoice = Invoice.builder()
                .invoiceId(INVOICE_ID)
                .invoiceCode("INV-2026-000001")
                .patient(patient)
                .totalAmount(new BigDecimal("300.00"))
                .discountAmount(BigDecimal.ZERO)
                .vat(BigDecimal.ZERO)
                .grandTotal(new BigDecimal("300.00"))
                .status(InvoiceStatus.PENDING)
                .details(new ArrayList<>())
                .payments(new ArrayList<>())
                .build();

        when(invoiceRepository.findDetailById(INVOICE_ID)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.findById(INVOICE_ID)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(i -> i.getArgument(0));
        when(invoiceRepository.sumSuccessfulPaymentsForInvoice(any())).thenReturn(BigDecimal.ZERO);
    }

    private InvoiceDetailViewResponse detail() {
        return invoiceQueryService.getById(INVOICE_ID);
    }

    // ===================================================================== READ

    @Nested
    @DisplayName("Read")
    class Read {

        @Test
        void detailIncludesCodePatientAndBalance() {
            InvoiceDetailViewResponse result = detail();

            assertEquals("INV-2026-000001", result.getInvoiceCode());
            assertEquals("Jane Patient", result.getPatientName());
            assertEquals(new BigDecimal("300.00"), result.getGrandTotal());
            assertEquals(BigDecimal.ZERO, result.getPaidAmount());
            assertEquals(new BigDecimal("300.00"), result.getRemainingAmount());
            assertEquals(InvoiceStatus.PENDING, result.getStatus());
        }

        @Test
        void detailNotFound() {
            when(invoiceRepository.findDetailById(INVOICE_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class, () -> invoiceQueryService.getById(INVOICE_ID));
            assertEquals(ErrorCode.INVOICE_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        void statsAggregatesStatuses() {
            when(invoiceRepository.aggregateByStatus()).thenReturn(List.of(
                    new Object[]{InvoiceStatus.PENDING, 2L, new BigDecimal("500.00")},
                    new Object[]{InvoiceStatus.PAID, 3L, new BigDecimal("900.00")},
                    new Object[]{InvoiceStatus.CANCELLED, 1L, new BigDecimal("100.00")}));
            when(invoiceRepository.aggregatePaymentsByMethod()).thenReturn(List.of());
            when(invoiceRepository.sumSuccessfulPaymentsBetween(any(), any())).thenReturn(new BigDecimal("250.00"));

            InvoiceStatsResponse stats = invoiceQueryService.getStats();

            assertEquals(6, stats.getTotalInvoices());
            assertEquals(2, stats.getPendingInvoices());
            assertEquals(3, stats.getPaidInvoices());
            assertEquals(1, stats.getCancelledInvoices());
            assertEquals(new BigDecimal("500.00"), stats.getTotalOutstanding());
            assertEquals(new BigDecimal("900.00"), stats.getTotalCollected());
            assertEquals(new BigDecimal("250.00"), stats.getCollectedToday());
            assertEquals(new BigDecimal("1400.00"), stats.getTotalBilled());
        }
    }

    // =================================================================== UPDATE

    @Nested
    @DisplayName("Cash confirmation")
    class Update {

        private UpdateInvoiceRequest request(String amount) {
            UpdateInvoiceRequest request = new UpdateInvoiceRequest();
            request.setAmount(new BigDecimal(amount));
            return request;
        }

        private void markAwaitingCash() {
            invoice.setStatus(InvoiceStatus.AWAITING_CASH);
            invoice.setPreferredPaymentMethod(PaymentMethod.CASH.name());
        }

        @Test
        void cashInvoiceIsConfirmed() {
            markAwaitingCash();

            InvoiceDetailViewResponse result = invoiceQueryService.update(INVOICE_ID, request("100.00"));

            assertEquals(InvoiceStatus.PARTIAL, result.getStatus());
            ArgumentCaptor<Payment> captor = ArgumentCaptor.forClass(Payment.class);
            verify(paymentRepository).save(captor.capture());
            assertEquals(PaymentMethod.CASH, captor.getValue().getPaymentMethod());
            assertEquals(new BigDecimal("100.00"), captor.getValue().getAmount());
        }

        @Test
        void fullCashPaymentMarksInvoicePaid() {
            markAwaitingCash();

            InvoiceDetailViewResponse result = invoiceQueryService.update(INVOICE_ID, request("300.00"));

            assertEquals(InvoiceStatus.PAID, result.getStatus());
        }

        @Test
        void furtherCashPaymentAllowedWhilePartial() {
            invoice.setStatus(InvoiceStatus.PARTIAL);
            invoice.setPreferredPaymentMethod(PaymentMethod.CASH.name());

            InvoiceDetailViewResponse result = invoiceQueryService.update(INVOICE_ID, request("100.00"));

            assertEquals(InvoiceStatus.PARTIAL, result.getStatus());
        }

        @Test
        void invoiceWithoutCashChoiceIsRejected() {
            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.update(INVOICE_ID, request("10.00")));
            assertEquals(ErrorCode.INVOICE_PAYMENT_METHOD_NOT_CASH, ex.getErrorCode());
            verify(paymentRepository, never()).save(any());
        }

        @Test
        void bankTransferChoiceIsRejected() {
            invoice.setPreferredPaymentMethod(PaymentMethod.BANK_TRANSFER.name());

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.update(INVOICE_ID, request("10.00")));
            assertEquals(ErrorCode.INVOICE_PAYMENT_METHOD_NOT_CASH, ex.getErrorCode());
        }

        @Test
        void paidInvoiceIsRejected() {
            invoice.setStatus(InvoiceStatus.PAID);

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.update(INVOICE_ID, request("10.00")));
            assertEquals(ErrorCode.INVOICE_ALREADY_PAID, ex.getErrorCode());
        }

        @Test
        void cancelledInvoiceIsRejected() {
            invoice.setStatus(InvoiceStatus.CANCELLED);

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.update(INVOICE_ID, request("10.00")));
            assertEquals(ErrorCode.INVOICE_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void zeroAmountIsRejected() {
            markAwaitingCash();

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.update(INVOICE_ID, request("0")));
            assertEquals(ErrorCode.INVOICE_PAYMENT_AMOUNT_INVALID, ex.getErrorCode());
        }

        @Test
        void overpaymentIsRejected() {
            markAwaitingCash();

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.update(INVOICE_ID, request("300.01")));
            assertEquals(ErrorCode.INVOICE_PAYMENT_EXCEEDS_TOTAL, ex.getErrorCode());
        }

        @Test
        void cancelSetsStatus() {
            InvoiceDetailViewResponse result = invoiceQueryService.cancel(INVOICE_ID, "Duplicate");

            assertEquals(InvoiceStatus.CANCELLED, result.getStatus());
        }

        @Test
        void cancelPaidRejected() {
            invoice.setStatus(InvoiceStatus.PAID);

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.cancel(INVOICE_ID, "x"));
            assertEquals(ErrorCode.INVOICE_ALREADY_PAID, ex.getErrorCode());
        }

        @Test
        void cancelRejectsAnotherPatientsInvoice() {
            when(accessService.hasAuthority("ROLE_PATIENT")).thenReturn(true);
            when(accessService.hasAuthority("ROLE_CASHIER")).thenReturn(false);
            when(accessService.isAdmin()).thenReturn(false);
            when(accessService.currentUserId()).thenReturn(UUID.randomUUID());

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.cancel(INVOICE_ID, "IDOR attempt"));
            assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
            verify(invoiceRepository, never()).save(any());
        }

        @Test
        void cancelAllowsOwningPatient() {
            when(accessService.hasAuthority("ROLE_PATIENT")).thenReturn(true);
            when(accessService.hasAuthority("ROLE_CASHIER")).thenReturn(false);
            when(accessService.isAdmin()).thenReturn(false);
            when(accessService.currentUserId()).thenReturn(PATIENT_ID);

            InvoiceDetailViewResponse result = invoiceQueryService.cancel(INVOICE_ID, "Changed mind");
            assertEquals(InvoiceStatus.CANCELLED, result.getStatus());
        }
    }

    // ================================================================== PAYMENT

    @Nested
    @DisplayName("Manual payment")
    class ManualPayment {

        private RecordPaymentRequest request(String amount, RecordPaymentRequest.PaymentMethodInput method) {
            RecordPaymentRequest request = new RecordPaymentRequest();
            request.setAmount(new BigDecimal(amount));
            request.setPaymentMethod(method);
            return request;
        }

        @Test
        @DisplayName("a payment below the total marks the invoice PARTIAL")
        void partialPayment() {
            InvoiceDetailViewResponse result = invoiceQueryService.recordPayment(
                    INVOICE_ID, request("100.00", RecordPaymentRequest.PaymentMethodInput.CASH));

            assertEquals(InvoiceStatus.PARTIAL, result.getStatus());

            ArgumentCaptor<Payment> captor = ArgumentCaptor.forClass(Payment.class);
            verify(paymentRepository).save(captor.capture());
            assertEquals(PaymentMethod.CASH, captor.getValue().getPaymentMethod());
            assertEquals(PaymentStatus.SUCCESS, captor.getValue().getStatus());
            assertEquals(new BigDecimal("100.00"), captor.getValue().getAmount());
        }

        @Test
        @DisplayName("a payment equal to the total marks the invoice PAID")
        void fullPayment() {
            InvoiceDetailViewResponse result = invoiceQueryService.recordPayment(
                    INVOICE_ID, request("300.00", RecordPaymentRequest.PaymentMethodInput.CASH));

            assertEquals(InvoiceStatus.PAID, result.getStatus());
        }

        @Test
        void overpaymentRejected() {
            AppException ex = assertThrows(AppException.class, () -> invoiceQueryService.recordPayment(
                    INVOICE_ID, request("300.01", RecordPaymentRequest.PaymentMethodInput.CASH)));
            assertEquals(ErrorCode.INVOICE_PAYMENT_EXCEEDS_TOTAL, ex.getErrorCode());
            verify(paymentRepository, never()).save(any());
        }

        @Test
        void zeroAmountRejected() {
            AppException ex = assertThrows(AppException.class, () -> invoiceQueryService.recordPayment(
                    INVOICE_ID, request("0", RecordPaymentRequest.PaymentMethodInput.CASH)));
            assertEquals(ErrorCode.INVOICE_PAYMENT_AMOUNT_INVALID, ex.getErrorCode());
        }

        @Test
        void remainingBalanceAccountsForEarlierPayments() {
            when(invoiceRepository.sumSuccessfulPaymentsForInvoice(INVOICE_ID))
                    .thenReturn(new BigDecimal("250.00"));

            AppException ex = assertThrows(AppException.class, () -> invoiceQueryService.recordPayment(
                    INVOICE_ID, request("60.00", RecordPaymentRequest.PaymentMethodInput.CASH)));
            assertEquals(ErrorCode.INVOICE_PAYMENT_EXCEEDS_TOTAL, ex.getErrorCode());
        }

        @Test
        void cancelledInvoiceRejectsPayment() {
            invoice.setStatus(InvoiceStatus.CANCELLED);

            AppException ex = assertThrows(AppException.class, () -> invoiceQueryService.recordPayment(
                    INVOICE_ID, request("10.00", RecordPaymentRequest.PaymentMethodInput.CASH)));
            assertEquals(ErrorCode.INVOICE_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void paidInvoiceRejectsPayment() {
            invoice.setStatus(InvoiceStatus.PAID);

            AppException ex = assertThrows(AppException.class, () -> invoiceQueryService.recordPayment(
                    INVOICE_ID, request("10.00", RecordPaymentRequest.PaymentMethodInput.CASH)));
            assertEquals(ErrorCode.INVOICE_ALREADY_PAID, ex.getErrorCode());
        }
    }

    // ============================================================ PAYMENT METHOD

    @org.junit.jupiter.api.Nested
    @DisplayName("Payment method choice")
    class PaymentMethodChoice {

        @Test
        void cashMovesInvoiceToAwaitingCash() {
            var result = invoiceQueryService.choosePaymentMethod(INVOICE_ID, "CASH");

            assertEquals(InvoiceStatus.AWAITING_CASH, result.getStatus());
            assertEquals("CASH", result.getPreferredPaymentMethod());
        }

        @Test
        void bankTransferKeepsInvoicePending() {
            var result = invoiceQueryService.choosePaymentMethod(INVOICE_ID, "bank_transfer");

            assertEquals(InvoiceStatus.PENDING, result.getStatus());
            assertEquals("BANK_TRANSFER", result.getPreferredPaymentMethod());
        }

        @Test
        void patientInvoiceResponseExposesAppointmentAndPreferredMethod() {
            UUID appointmentId = UUID.randomUUID();
            var appointment = com.example.HospitalBE.appointment.entity.Appointment.builder()
                    .appointmentId(appointmentId)
                    .status(com.example.HospitalBE.appointment.enums.AppointmentStatus.CLOSED)
                    .build();
            invoice.setAppointment(appointment);
            invoice.setPreferredPaymentMethod("BANK_TRANSFER");

            var response = invoiceMapper.toInvoiceResponse(invoice);

            assertEquals(appointmentId, response.getAppointmentId());
            assertEquals("BANK_TRANSFER", response.getPreferredPaymentMethod());
        }

        @Test
        void unknownMethodRejected() {
            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.choosePaymentMethod(INVOICE_ID, "BITCOIN"));
            assertEquals(ErrorCode.INVOICE_PAYMENT_METHOD_INVALID, ex.getErrorCode());
        }

        @Test
        void paidInvoiceCannotChangeMethod() {
            invoice.setStatus(InvoiceStatus.PAID);

            AppException ex = assertThrows(AppException.class,
                    () -> invoiceQueryService.choosePaymentMethod(INVOICE_ID, "CASH"));
            assertEquals(ErrorCode.INVOICE_ALREADY_PAID, ex.getErrorCode());
        }

        private RecordPaymentRequest payRequest(String amount, RecordPaymentRequest.PaymentMethodInput method) {
            RecordPaymentRequest r = new RecordPaymentRequest();
            r.setAmount(new BigDecimal(amount));
            r.setPaymentMethod(method);
            return r;
        }

        @Test
        void cashPaymentClosesTheVisit() {
            var appointment = com.example.HospitalBE.appointment.entity.Appointment.builder()
                    .appointmentId(UUID.randomUUID())
                    .status(com.example.HospitalBE.appointment.enums.AppointmentStatus.COMPLETED)
                    .build();
            invoice.setAppointment(appointment);
            when(accessService.currentUserId()).thenReturn(UUID.randomUUID());

            invoiceQueryService.recordPayment(INVOICE_ID,
                    payRequest("300.00", RecordPaymentRequest.PaymentMethodInput.CASH));

            assertEquals(com.example.HospitalBE.appointment.enums.AppointmentStatus.CLOSED,
                    appointment.getStatus());
            assertNotNull(appointment.getPatientConfirmedAt());
        }

        @Test
        void bankTransferPaymentDoesNotCloseTheVisit() {
            var appointment = com.example.HospitalBE.appointment.entity.Appointment.builder()
                    .appointmentId(UUID.randomUUID())
                    .status(com.example.HospitalBE.appointment.enums.AppointmentStatus.COMPLETED)
                    .build();
            invoice.setAppointment(appointment);

            invoiceQueryService.recordPayment(INVOICE_ID,
                    payRequest("300.00", RecordPaymentRequest.PaymentMethodInput.BANK_TRANSFER));

            assertEquals(com.example.HospitalBE.appointment.enums.AppointmentStatus.COMPLETED,
                    appointment.getStatus());
        }
    }
}
