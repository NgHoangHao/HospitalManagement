package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.payment.entity.Payment;
import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.example.HospitalBE.payment.enums.PaymentStatus;
import com.example.HospitalBE.payment.repository.PaymentRepository;
import com.example.HospitalBE.utils.MBBankService;
import com.example.HospitalBE.utils.dto.mbbank.MBTransaction;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvoicePaymentService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final List<InvoiceStatus> TRANSFER_PAYABLE_STATUSES =
            List.of(InvoiceStatus.PENDING, InvoiceStatus.PARTIAL);

    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;
    private final MBBankService mbBankService;


    public long countPendingInvoicesToday() {
        LocalDate today = LocalDate.now(ZONE);
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.plusDays(1).atStartOfDay();
        return invoiceRepository.countPendingBankTransferInvoicesBetween(
                TRANSFER_PAYABLE_STATUSES, startOfDay, endOfDay);
    }

    @Transactional
    public int checkAndReconcileInvoicePayments() {
        LocalDate today = LocalDate.now(ZONE);
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.plusDays(1).atStartOfDay();
        log.info("Fetching BANK_TRANSFER invoices for reconciliation: from={} to={}", startOfDay, endOfDay);
        List<Invoice> pendingInvoices = invoiceRepository
                .findPendingBankTransferInvoicesBetweenWithDetails(
                        TRANSFER_PAYABLE_STATUSES, startOfDay, endOfDay);
        log.info("Found {} PENDING invoice(s) for reconciliation.", pendingInvoices.size());
        if (pendingInvoices.isEmpty()) {
            return 0;
        }
        log.info("Calling MBBank API to fetch today's transactions...");
        List<MBTransaction> transactions;
        try {
            transactions = mbBankService.fetchTodayTransactions();
        } catch (Exception e) {
            log.error("Failed to fetch MBBank transactions during invoice reconciliation: {}", e.getMessage(), e);
            return 0;
        }

        if (transactions.isEmpty()) {
            log.info("Invoice polling: No MBBank transactions returned for today.");
            return 0;
        }
        log.info("Retrieved {} MBBank transaction(s). Starting invoice matching...", transactions.size());
        Map<String, Invoice> invoiceByTransferContent = new HashMap<>();
        for (Invoice invoice : pendingInvoices) {
            String transferContent = buildTransferContent(invoice);
            String normalized = normalizeString(transferContent);
            invoiceByTransferContent.put(normalized, invoice);
            log.info("Registered invoice for matching: invoiceId={}, transferContent='{}', normalized='{}'",
                    invoice.getInvoiceId(), transferContent, normalized);
        }
        int paidCount = 0;
        for (MBTransaction tx : transactions) {
            if (tx == null || tx.getRefNo() == null || tx.getDescription() == null) {
                continue;
            }
            String refNo = tx.getRefNo().trim();
            if (paymentRepository.existsByTransactionId(refNo)) {
                continue;
            }
            String descNormalized = normalizeString(tx.getDescription());
            Invoice matchedInvoice = null;
            for (Map.Entry<String, Invoice> entry : invoiceByTransferContent.entrySet()) {
                if (descNormalized.contains(entry.getKey())) {
                    matchedInvoice = entry.getValue();
                    break;
                }
            }
            if (matchedInvoice == null) {
                continue;
            }
            long creditAmount = tx.getCreditAmountAsLong();
            BigDecimal grandTotal = matchedInvoice.getGrandTotal() != null
                    ? matchedInvoice.getGrandTotal() : BigDecimal.ZERO;
            BigDecimal alreadyPaid = invoiceRepository.sumSuccessfulPaymentsForInvoice(matchedInvoice.getInvoiceId());
            long requiredAmount = grandTotal.subtract(alreadyPaid != null ? alreadyPaid : BigDecimal.ZERO)
                    .max(BigDecimal.ZERO)
                    .longValue();
            if (creditAmount >= requiredAmount) {
                matchedInvoice.setStatus(InvoiceStatus.PAID);
                invoiceRepository.save(matchedInvoice);
                Payment payment = Payment.builder()
                        .invoice(matchedInvoice)
                        .amount(BigDecimal.valueOf(creditAmount))
                        .paymentMethod(PaymentMethod.BANK_TRANSFER)
                        .transactionId(refNo)
                        .isSuccess(true)
                        .reason("Payment received successfully via MBBank transfer")
                        .status(PaymentStatus.SUCCESS)
                        .build();
                paymentRepository.save(payment);
                closeVisitAfterBankTransfer(matchedInvoice);
                String transferContent = buildTransferContent(matchedInvoice);
                invoiceByTransferContent.remove(normalizeString(transferContent));
                paidCount++;
                log.info("Invoice PAID: invoiceId={}, refNo={}, creditAmount={}, requiredAmount={}",
                        matchedInvoice.getInvoiceId(), refNo, creditAmount, requiredAmount);
            } else {
                matchedInvoice.setStatus(InvoiceStatus.FAILED);
                invoiceRepository.save(matchedInvoice);
                Payment payment = Payment.builder()
                        .invoice(matchedInvoice)
                        .amount(BigDecimal.valueOf(creditAmount))
                        .paymentMethod(PaymentMethod.BANK_TRANSFER)
                        .transactionId(refNo)
                        .isSuccess(false)
                        .reason("Insufficient amount. Required: " + requiredAmount + " VND, Received: " + creditAmount + " VND")
                        .status(PaymentStatus.FAILED)
                        .build();
                paymentRepository.save(payment);
                String transferContent = buildTransferContent(matchedInvoice);
                invoiceByTransferContent.remove(normalizeString(transferContent));
                log.warn("Invoice FAILED: invoiceId={}, refNo={}, creditAmount={}, requiredAmount={} (insufficient amount)",
                        matchedInvoice.getInvoiceId(), refNo, creditAmount, requiredAmount);
            }
        }

        log.info("Invoice reconciliation finished. Total paid: {}, Total remaining pending: {}",
                paidCount, invoiceByTransferContent.size());

        return paidCount;
    }

    private void closeVisitAfterBankTransfer(Invoice invoice) {
        Appointment appointment = invoice.getAppointment();
        if (appointment == null || appointment.getStatus() != AppointmentStatus.COMPLETED) {
            return;
        }
        appointment.setStatus(AppointmentStatus.CLOSED);
        appointment.setPatientConfirmedAt(LocalDateTime.now());
        if (invoice.getPatient() != null) {
            appointment.setConfirmedBy(invoice.getPatient().getUserId());
        }
        appointmentRepository.save(appointment);
        log.info("Visit closed by bank transfer payment, appointmentId={}", appointment.getAppointmentId());
    }

    private String buildTransferContent(Invoice invoice) {
        return "HD " + invoice.getInvoiceId().toString().substring(0, 8);
    }

    private String normalizeString(String input) {
        if (input == null) return "";
        return input.toUpperCase().replaceAll("[^A-Z0-9]", "");
    }
}

