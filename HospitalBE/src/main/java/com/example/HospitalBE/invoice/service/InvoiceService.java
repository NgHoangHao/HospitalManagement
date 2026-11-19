package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.invoice.dto.request.CreateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.mapper.InvoiceMapper;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.example.HospitalBE.utils.QRCodeService;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Slf4j
@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final InvoiceServiceSupport invoiceServiceSupport;
    private final InvoiceMapper invoiceMapper;
    private final QRCodeService qrCodeService;
    private final MedicalRecordAccessService accessService;

    /**
     * Creates the invoice for a signed visit. Services were already recorded on the
     * medical record, so the caller passes their ids; the price is snapshotted again
     * from the service catalogue by {@link InvoiceServiceSupport}.
     *
     * <p>Idempotent per appointment: when an invoice already exists for the appointment it
     * is returned instead of creating a duplicate.</p>
     */
    @Transactional
    public InvoiceResponse createForAppointment(UUID appointmentId, UUID patientId,
                                                List<UUID> serviceIds, String note) {
        if (appointmentId != null && invoiceRepository.existsByAppointmentAppointmentId(appointmentId)) {
            Invoice existing = invoiceRepository.findByAppointmentAppointmentId(appointmentId)
                    .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
            log.info("Invoice already exists for appointment {}, returning {}", appointmentId,
                    existing.getInvoiceCode());
            return invoiceMapper.toInvoiceResponse(existing);
        }

        CreateInvoiceRequest request = new CreateInvoiceRequest();
        request.setPatientId(patientId);
        request.setAppointmentId(appointmentId);
        request.setServiceIds(serviceIds);
        request.setNote(note);
        return createInvoice(request);
    }

    @Transactional
    public InvoiceResponse createInvoice(CreateInvoiceRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));
        }

        Invoice invoice = Invoice.builder()
                .patient(patient)
                .appointment(appointment)
                .status(InvoiceStatus.PENDING)
                .details(new ArrayList<>())
                .build();

        List<InvoiceDetail> details = invoiceServiceSupport.buildDetails(invoice, request.getServiceIds());
        invoice.setDetails(details);
        invoice.setTotalAmount(invoiceServiceSupport.totalOf(details));
        invoiceServiceSupport.applyDiscountAndVat(invoice, request.getDiscountAmount(), request.getVat());

        Invoice saved = invoiceRepository.save(invoice);
        saved.setInvoiceCode(generateInvoiceCode(saved));
        saved = invoiceRepository.save(saved);

        log.info("Invoice created id={}, code={}, patientId={}, total={}",
                saved.getInvoiceId(), saved.getInvoiceCode(), request.getPatientId(), saved.getGrandTotal());
        return invoiceMapper.toInvoiceResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<InvoiceResponse> getListInvoiceByPatient(PageRequest request, UUID patientId) {
        String statusValue = request.getStatus();
        InvoiceStatus status = null;
        if (statusValue != null && !statusValue.isBlank() && !"ALL".equalsIgnoreCase(statusValue.trim())) {
            String normalizedStatus = statusValue.trim().toUpperCase(Locale.ROOT);
            if ("UNPAID".equals(normalizedStatus)) {
                status = InvoiceStatus.PENDING;
            } else {
                try {
                    status = InvoiceStatus.valueOf(normalizedStatus);
                } catch (IllegalArgumentException ex) {
                    throw new AppException(ErrorCode.INVALID_STATUS);
                }
            }
        }
        final InvoiceStatus statusFilter = status;
        Specification<Invoice> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.join("patient", JoinType.LEFT).get("userId"), patientId));
            if (statusFilter != null) {
                predicates.add(cb.equal(root.get("status"), statusFilter));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Invoice> page = invoiceRepository.findAll(specification, pageable);
        List<InvoiceResponse> responses = invoiceMapper.toInvoiceResponseList(page.getContent());
        return PageResponse.from(page, responses, invoiceRepository.countByPatient_UserId(patientId));
    }

    @Transactional(readOnly = true)
    public String generateInvoiceQRCode(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
        }
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_CANCELLED);
        }
        // Only generate VietQR once the cashier has routed this invoice to BANK_TRANSFER.
        if (!PaymentMethod.BANK_TRANSFER.name().equalsIgnoreCase(invoice.getPreferredPaymentMethod())) {
            throw new AppException(ErrorCode.INVOICE_PAYMENT_METHOD_NOT_BANK_TRANSFER);
        }
        // Patients may only fetch a QR code for their own invoices.
        if (accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)
                && !accessService.isAdmin()
                && !accessService.hasAuthority("ROLE_CASHIER")) {
            UUID ownerId = invoice.getPatient() != null ? invoice.getPatient().getUserId() : null;
            if (!accessService.currentUserId().equals(ownerId)) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }
        }
        java.math.BigDecimal grandTotal = invoice.getGrandTotal() != null
                ? invoice.getGrandTotal()
                : (invoice.getTotalAmount() != null ? invoice.getTotalAmount() : java.math.BigDecimal.ZERO);
        java.math.BigDecimal paid = invoiceRepository.sumSuccessfulPaymentsForInvoice(invoiceId);
        java.math.BigDecimal remaining = grandTotal.subtract(paid != null ? paid : java.math.BigDecimal.ZERO)
                .max(java.math.BigDecimal.ZERO);
        Long amount = remaining.longValue();
        String addInfo = "HD " + invoiceId.toString().substring(0, 8);
        log.info("Generating QR code for invoice id={}, amount={}", invoiceId, amount);
        return qrCodeService.generateQRCodeDataUrl(amount, addInfo);
    }

    /** Generates INV-yyyy-######, retrying while the candidate is already taken. */
    private String generateInvoiceCode(Invoice invoice) {
        int year = (invoice.getCreatedAt() != null ? invoice.getCreatedAt() : LocalDateTime.now()).getYear();
        String prefix = String.format("INV-%d-", year);
        for (int attempt = 0; attempt < 20; attempt++) {
            long sequence = invoiceRepository.countByInvoiceCodeStartingWith(prefix) + 1 + attempt;
            String candidate = prefix + String.format("%06d", sequence);
            if (!invoiceRepository.existsByInvoiceCode(candidate)) {
                return candidate;
            }
        }
        String fallback = prefix + invoice.getInvoiceId().toString().replace("-", "").substring(0, 6)
                .toUpperCase(Locale.ROOT);
        if (invoiceRepository.existsByInvoiceCode(fallback)) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
        return fallback;
    }
}
