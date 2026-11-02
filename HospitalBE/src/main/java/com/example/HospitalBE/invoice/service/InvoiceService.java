package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.invoice.dto.request.CreateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.mapper.InvoiceMapper;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.service.entity.Service;
import com.example.HospitalBE.service.repository.ServiceRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.QRCodeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final PatientRepository patientRepository;
    private final ServiceRepository serviceRepository;
    private final InvoiceMapper invoiceMapper;
    private final QRCodeService qrCodeService;

    @Transactional
    public InvoiceResponse createInvoice(CreateInvoiceRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        BigDecimal discountAmount = request.getDiscountAmount() != null ? request.getDiscountAmount() : BigDecimal.ZERO;
        BigDecimal vat = request.getVat() != null ? request.getVat() : BigDecimal.ZERO;
        Invoice invoice = Invoice.builder()
                .patient(patient)
                .discountAmount(discountAmount)
                .vat(vat)
                .status(InvoiceStatus.PENDING)
                .build();
        List<InvoiceDetail> details = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (UUID serviceId : request.getServiceIds()) {
            Service service = serviceRepository.findById(serviceId)
                    .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));
            BigDecimal unitPrice = service.getPrice() != null ? service.getPrice() : BigDecimal.ZERO;
            InvoiceDetail detail = InvoiceDetail.builder()
                    .invoice(invoice)
                    .service(service)
                    .unitPrice(unitPrice)
                    .build();

            details.add(detail);
            totalAmount = totalAmount.add(unitPrice);
        }
        BigDecimal grandTotal = totalAmount.subtract(discountAmount).add(vat);
        invoice.setDetails(details);
        invoice.setTotalAmount(totalAmount);
        invoice.setGrandTotal(grandTotal);
        Invoice savedInvoice = invoiceRepository.save(invoice);
        return invoiceMapper.toInvoiceResponse(savedInvoice);
    }

    @Transactional(readOnly = true)
    public String generateInvoiceQRCode(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        Long amount = invoice.getTotalAmount() != null ? invoice.getTotalAmount().longValue() : 0L;
        String addInfo = "HD " + invoiceId.toString().substring(0, 8);
        log.info("Generating QR code for invoice id={}, amount={}", invoiceId, amount);
        return qrCodeService.generateQRCodeDataUrl(amount, addInfo);
    }

}
