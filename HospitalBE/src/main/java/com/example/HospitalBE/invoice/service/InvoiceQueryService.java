package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.invoice.dto.request.RecordPaymentRequest;
import com.example.HospitalBE.invoice.dto.request.UpdateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.response.InvoiceDetailViewResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceStatsResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceSummaryResponse;
import com.example.HospitalBE.invoice.dto.response.PaymentEntryResponse;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.mapper.InvoiceMapper;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.payment.entity.Payment;
import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.example.HospitalBE.payment.enums.PaymentStatus;
import com.example.HospitalBE.payment.repository.PaymentRepository;
import com.example.HospitalBE.user.entity.User;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Reads, edits, cancellation and manual payment of invoices.
 * Invoice creation and VietQR generation stay in {@link InvoiceService}.
 */
@Slf4j
@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class InvoiceQueryService {

    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;
    private final InvoiceMapper invoiceMapper;
    private final InvoiceServiceSupport invoiceServiceSupport;
    private final com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService accessService;

    // -------------------------------------------------------------------- read

    @Transactional(readOnly = true)
    public PageResponse<InvoiceSummaryResponse> getPage(PageRequest request) {
        Map<String, String> filters = request.getFilter() != null ? request.getFilter() : Map.of();

        String statusValue = filters.get("status");
        InvoiceStatus status = null;
        if (statusValue != null && !statusValue.isBlank() && !"All".equalsIgnoreCase(statusValue)) {
            try {
                status = InvoiceStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ex) {
                throw new AppException(ErrorCode.INVALID_STATUS);
            }
        }

        UUID patientId = parseUuid(filters.get("patientId"));
        UUID appointmentId = parseUuid(filters.get("appointmentId"));
        LocalDate fromDate = parseDate(filters.get("fromDate"));
        LocalDate toDate = parseDate(filters.get("toDate"));
        String keyword = request.getSearch() == null || request.getSearch().isBlank()
                ? null : request.getSearch().trim().toLowerCase(Locale.ROOT);

        final InvoiceStatus statusFilter = status;
        final UUID patientFilter = patientId;
        final UUID appointmentFilter = appointmentId;

        Specification<Invoice> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (statusFilter != null) {
                predicates.add(cb.equal(root.get("status"), statusFilter));
            }
            if (patientFilter != null) {
                predicates.add(cb.equal(root.join("patient", JoinType.LEFT).get("userId"), patientFilter));
            }
            if (appointmentFilter != null) {
                predicates.add(cb.equal(root.join("appointment", JoinType.LEFT).get("appointmentId"),
                        appointmentFilter));
            }
            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), fromDate.atStartOfDay()));
            }
            if (toDate != null) {
                predicates.add(cb.lessThan(root.get("createdAt"), toDate.plusDays(1).atStartOfDay()));
            }
            if (keyword != null) {
                Join<Object, Object> patient = root.join("patient", JoinType.LEFT);
                Join<Object, Object> patientUser = patient.join("user", JoinType.LEFT);
                String pattern = "%" + keyword + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("invoiceCode")), pattern),
                        cb.like(cb.lower(patientUser.get("fullName")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort.Direction direction = "ASC".equalsIgnoreCase(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "createdAt"));

        Page<Invoice> page = invoiceRepository.findAll(specification, pageable);
        List<InvoiceSummaryResponse> items = page.getContent().stream()
                .map(this::toSummary)
                .sorted(Comparator.comparing(InvoiceSummaryResponse::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
        return PageResponse.from(page, items);
    }

    @Transactional(readOnly = true)
    public InvoiceDetailViewResponse getById(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        return toDetail(invoice);
    }

    @Transactional(readOnly = true)
    public InvoiceStatsResponse getStats() {
        InvoiceStatsResponse stats = new InvoiceStatsResponse();

        for (Object[] row : invoiceRepository.aggregateByStatus()) {
            InvoiceStatus status = (InvoiceStatus) row[0];
            long count = ((Number) row[1]).longValue();
            BigDecimal sum = toBigDecimal(row[2]);

            stats.setTotalInvoices(stats.getTotalInvoices() + count);
            switch (status) {
                case PENDING, PARTIAL -> {
                    stats.setPendingInvoices(stats.getPendingInvoices() + count);
                    stats.setTotalOutstanding(stats.getTotalOutstanding().add(sum));
                }
                case PAID -> {
                    stats.setPaidInvoices(stats.getPaidInvoices() + count);
                    stats.setTotalCollected(stats.getTotalCollected().add(sum));
                }
                case CANCELLED -> stats.setCancelledInvoices(stats.getCancelledInvoices() + count);
                default -> { }
            }
            if (status != InvoiceStatus.CANCELLED && status != InvoiceStatus.REFUNDED) {
                stats.setTotalBilled(stats.getTotalBilled().add(sum));
            }
        }

        LocalDate today = LocalDate.now();
        stats.setCollectedToday(invoiceRepository.sumSuccessfulPaymentsBetween(
                today.atStartOfDay(), today.plusDays(1).atStartOfDay()));

        for (Object[] row : invoiceRepository.aggregatePaymentsByMethod()) {
            if (row[0] == null) {
                continue;
            }
            InvoiceStatsResponse.PaymentMethodBreakdown breakdown =
                    new InvoiceStatsResponse.PaymentMethodBreakdown();
            breakdown.setPaymentMethod(String.valueOf(row[0]));
            breakdown.setStatus(null);
            breakdown.setCount(((Number) row[2]).longValue());
            breakdown.setAmount(toBigDecimal(row[3]));
            stats.getPaymentMethods().add(breakdown);
            if (PaymentStatus.SUCCESS.name().equals(String.valueOf(row[1]))) {
                stats.getPaymentMethods().get(stats.getPaymentMethods().size() - 1);
            }
        }

        return stats;
    }

    // ------------------------------------------------------------------ update

    @Transactional
    public InvoiceDetailViewResponse update(UUID invoiceId, UpdateInvoiceRequest request) {
        Invoice invoice = requireEditable(invoiceId);

        if (request.getPatientId() != null
                && !request.getPatientId().equals(invoice.getPatient().getUserId())) {
            throw new AppException(ErrorCode.INVOICE_NOT_EDITABLE);
        }

        if (request.getServiceIds() != null && !request.getServiceIds().isEmpty()) {
            // Replacing the lines while the invoice already has money on it would break
            // the balance, so it is only possible while the invoice is untouched.
            if (paymentRepository.countByInvoiceInvoiceId(invoiceId) > 0) {
                throw new AppException(ErrorCode.INVOICE_HAS_PAYMENTS);
            }
        }

        invoiceServiceSupport.recalculate(invoice, request.getDiscountAmount(), request.getVat(),
                request.getServiceIds(), null);

        Invoice saved = invoiceRepository.save(invoice);
        log.info("Invoice updated id={}", invoiceId);
        return toDetail(saved);
    }

    @Transactional
    public InvoiceDetailViewResponse cancel(UUID invoiceId, String reason) {
        Invoice invoice = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
        }
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
        }
        invoice.setStatus(InvoiceStatus.CANCELLED);
        Invoice saved = invoiceRepository.save(invoice);
        log.info("Invoice cancelled id={}, reason={}", invoiceId, reason);
        return toDetail(saved);
    }

    // ---------------------------------------------------------------- payment

    @Transactional
    public InvoiceDetailViewResponse recordPayment(UUID invoiceId, RecordPaymentRequest request) {
        Invoice invoice = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));

        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
        }
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new AppException(ErrorCode.INVOICE_PAYMENT_AMOUNT_INVALID);
        }

        BigDecimal alreadyPaid = invoiceRepository.sumSuccessfulPaymentsForInvoice(invoiceId);
        BigDecimal remaining = nullSafe(invoice.getGrandTotal()).subtract(alreadyPaid);
        if (request.getAmount().compareTo(remaining) > 0) {
            throw new AppException(ErrorCode.INVOICE_PAYMENT_EXCEEDS_TOTAL);
        }

        PaymentMethod method;
        try {
            method = PaymentMethod.valueOf(request.getPaymentMethod().name());
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new AppException(ErrorCode.INVALID_STATUS);
        }

        Payment payment = Payment.builder()
                .invoice(invoice)
                .amount(request.getAmount())
                .paymentMethod(method)
                .transactionId(request.getReference())
                .isSuccess(true)
                .reason(request.getNote() != null ? request.getNote() : "Manual payment recorded at the counter")
                .status(PaymentStatus.SUCCESS)
                .build();
        paymentRepository.save(payment);

        // Keep the in-memory collection in sync: the invoice was loaded before the payment
        // existed, so getPayments() would otherwise still return the old snapshot.
        if (invoice.getPayments() == null) {
            invoice.setPayments(new ArrayList<>());
        }
        invoice.getPayments().add(payment);

        BigDecimal totalPaid = alreadyPaid.add(request.getAmount());
        invoice.setStatus(totalPaid.compareTo(nullSafe(invoice.getGrandTotal())) >= 0
                ? InvoiceStatus.PAID : InvoiceStatus.PARTIAL);
        Invoice saved = invoiceRepository.save(invoice);

        // Cash collected at the counter also closes the visit, in case the patient left
        // without confirming it. Closing is idempotent, so an already closed visit is fine.
        if (method == PaymentMethod.CASH && saved.getStatus() == InvoiceStatus.PAID) {
            closeVisitAfterCashPayment(saved);
        }

        log.info("Manual payment recorded invoiceId={}, amount={}, method={}, status={}",
                invoiceId, request.getAmount(), method, saved.getStatus());
        return toDetail(saved);
    }

    /**
     * The patient picks how to pay after closing the visit:
     * <ul>
     *   <li>{@code BANK_TRANSFER} keeps the invoice PENDING so the QR code can be paid;</li>
     *   <li>{@code CASH} moves it to AWAITING_CASH so the cashier collects it.</li>
     * </ul>
     * The choice may be changed while the invoice is still unpaid.
     */
    @Transactional
    public InvoiceDetailViewResponse choosePaymentMethod(UUID invoiceId, String method) {
        Invoice invoice = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));

        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
        }
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
        }

        PaymentMethod chosen;
        try {
            chosen = PaymentMethod.valueOf(String.valueOf(method).trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new AppException(ErrorCode.INVOICE_PAYMENT_METHOD_INVALID);
        }

        invoice.setPreferredPaymentMethod(chosen.name());
        invoice.setStatus(chosen == PaymentMethod.CASH
                ? InvoiceStatus.AWAITING_CASH
                : InvoiceStatus.PENDING);
        Invoice saved = invoiceRepository.save(invoice);
        log.info("Invoice {} payment method set to {}, status={}",
                invoiceId, chosen, saved.getStatus());
        return toDetail(saved);
    }

    private void closeVisitAfterCashPayment(Invoice invoice) {
        var appointment = invoice.getAppointment();
        if (appointment == null || appointment.getStatus() != AppointmentStatus.COMPLETED) {
            return;
        }
        appointment.setStatus(AppointmentStatus.CLOSED);
        appointment.setPatientConfirmedAt(LocalDateTime.now());
        appointment.setConfirmedBy(accessService.currentUserId());
        appointmentRepository.save(appointment);
        log.info("Visit closed by cash payment, appointmentId={}", appointment.getAppointmentId());
    }

    // ---------------------------------------------------------------- helpers

    private Invoice requireEditable(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        switch (invoice.getStatus()) {
            case CANCELLED -> throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
            case PAID -> throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
            case PARTIAL, REFUNDED, FAILED -> throw new AppException(ErrorCode.INVOICE_NOT_EDITABLE);
            default -> { }
        }
        return invoice;
    }

    private InvoiceSummaryResponse toSummary(Invoice invoice) {
        InvoiceSummaryResponse item = new InvoiceSummaryResponse();
        item.setInvoiceId(invoice.getInvoiceId());
        item.setInvoiceCode(invoice.getInvoiceCode());
        item.setPatientId(invoice.getPatient() != null ? invoice.getPatient().getUserId() : null);
        item.setPatientName(userName(invoice));
        item.setAppointmentId(invoice.getAppointment() != null
                ? invoice.getAppointment().getAppointmentId() : null);
        item.setTotalAmount(invoice.getTotalAmount());
        item.setDiscountAmount(invoice.getDiscountAmount());
        item.setVat(invoice.getVat());
        item.setGrandTotal(invoice.getGrandTotal());
        item.setPaidAmount(invoiceRepository.sumSuccessfulPaymentsForInvoice(invoice.getInvoiceId()));
        item.setStatus(invoice.getStatus());
        item.setPreferredPaymentMethod(invoice.getPreferredPaymentMethod());
        item.setServiceCount(invoice.getDetails() != null ? invoice.getDetails().size() : 0);
        item.setCreatedAt(invoice.getCreatedAt());
        item.setUpdatedAt(invoice.getUpdatedAt());
        return item;
    }

    private InvoiceDetailViewResponse toDetail(Invoice invoice) {
        InvoiceDetailViewResponse detail = new InvoiceDetailViewResponse();
        detail.setInvoiceId(invoice.getInvoiceId());
        detail.setInvoiceCode(invoice.getInvoiceCode());
        detail.setPatientId(invoice.getPatient() != null ? invoice.getPatient().getUserId() : null);
        detail.setPatientName(userName(invoice));
        detail.setPatientPhone(patientField(invoice, User::getPhone));
        detail.setPatientGender(invoice.getPatient() != null && invoice.getPatient().getUser() != null
                && invoice.getPatient().getUser().getGender() != null
                ? invoice.getPatient().getUser().getGender().name() : null);
        detail.setAppointmentId(invoice.getAppointment() != null
                ? invoice.getAppointment().getAppointmentId() : null);
        detail.setTotalAmount(invoice.getTotalAmount());
        detail.setDiscountAmount(invoice.getDiscountAmount());
        detail.setVat(invoice.getVat());
        detail.setGrandTotal(invoice.getGrandTotal());
        BigDecimal paid = invoiceRepository.sumSuccessfulPaymentsForInvoice(invoice.getInvoiceId());
        detail.setPaidAmount(paid);
        detail.setRemainingAmount(nullSafe(invoice.getGrandTotal()).subtract(paid));
        detail.setStatus(invoice.getStatus());
        detail.setPreferredPaymentMethod(invoice.getPreferredPaymentMethod());
        detail.setCreatedAt(invoice.getCreatedAt());
        detail.setUpdatedAt(invoice.getUpdatedAt());
        detail.setDetails(invoiceMapper.toInvoiceDetailResponseList(
                invoice.getDetails() != null ? invoice.getDetails() : List.of()));

        List<PaymentEntryResponse> payments = new ArrayList<>();
        if (invoice.getPayments() != null) {
            for (Payment payment : invoice.getPayments()) {
                PaymentEntryResponse entry = new PaymentEntryResponse();
                entry.setPaymentId(payment.getPaymentId());
                entry.setAmount(payment.getAmount());
                entry.setPaymentMethod(payment.getPaymentMethod() != null
                        ? payment.getPaymentMethod().name() : null);
                entry.setTransactionId(payment.getTransactionId());
                entry.setSuccess(payment.isSuccess());
                entry.setReason(payment.getReason());
                entry.setStatus(payment.getStatus() != null ? payment.getStatus().name() : null);
                entry.setCreatedAt(payment.getCreatedAt());
                payments.add(entry);
            }
            payments.sort(Comparator.comparing(PaymentEntryResponse::getCreatedAt,
                    Comparator.nullsLast(Comparator.reverseOrder())));
        }
        detail.setPayments(payments);
        return detail;
    }

    private String userName(Invoice invoice) {
        return patientField(invoice, User::getFullName);
    }

    private String patientField(Invoice invoice, java.util.function.Function<User, String> getter) {
        if (invoice.getPatient() == null || invoice.getPatient().getUser() == null) {
            return null;
        }
        return getter.apply(invoice.getPatient().getUser());
    }

    private BigDecimal nullSafe(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) {
            return BigDecimal.ZERO;
        }
        if (value instanceof BigDecimal decimal) {
            return decimal;
        }
        return BigDecimal.valueOf(((Number) value).doubleValue());
    }

    private UUID parseUuid(String value) {
        if (value == null || value.isBlank() || "All".equalsIgnoreCase(value)) {
            return null;
        }
        try {
            return UUID.fromString(value.trim());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(value.trim());
        } catch (Exception ex) {
            return null;
        }
    }
}
