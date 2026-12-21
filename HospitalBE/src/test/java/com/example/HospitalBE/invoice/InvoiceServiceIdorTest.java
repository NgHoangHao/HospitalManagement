package com.example.HospitalBE.invoice;

import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.mapper.InvoiceMapper;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.invoice.service.InvoicePaymentService;
import com.example.HospitalBE.invoice.service.InvoiceService;
import com.example.HospitalBE.invoice.service.InvoiceServiceSupport;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("InvoiceService IDOR protection")
class InvoiceServiceIdorTest {

    @Mock private InvoiceRepository invoiceRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private AppointmentRepository appointmentRepository;
    @Mock private InvoiceServiceSupport invoiceServiceSupport;
    @Mock private InvoiceMapper invoiceMapper;
    @Mock private InvoicePaymentService invoicePaymentService;
    @Mock private MedicalRecordAccessService accessService;

    @InjectMocks private InvoiceService invoiceService;

    private static final UUID INVOICE_ID = UUID.randomUUID();
    private static final UUID OWNER_PATIENT_ID = UUID.randomUUID();
    private static final UUID OTHER_PATIENT_ID = UUID.randomUUID();

    private Invoice invoice;

    @BeforeEach
    void setUp() {
        Patient owner = Patient.builder().build();
        owner.setUserId(OWNER_PATIENT_ID);

        invoice = Invoice.builder()
                .invoiceId(INVOICE_ID)
                .invoiceCode("INV-2026-000123")
                .patient(owner)
                .totalAmount(new BigDecimal("200000"))
                .grandTotal(new BigDecimal("200000"))
                .status(InvoiceStatus.PENDING)
                .build();

        when(invoiceRepository.findById(INVOICE_ID)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.sumSuccessfulPaymentsForInvoice(INVOICE_ID)).thenReturn(BigDecimal.ZERO);
        when(invoicePaymentService.createOrGetPaymentQrUrl(any(Invoice.class), anyLong())).thenReturn("https://img.vietqr.io/image/970422-123-compact2.png");
    }

    @Test
    void qrCodeRejectsAnotherPatient() {
        when(accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)).thenReturn(true);
        when(accessService.hasAuthority("ROLE_CASHIER")).thenReturn(false);
        when(accessService.isAdmin()).thenReturn(false);
        when(accessService.currentUserId()).thenReturn(OTHER_PATIENT_ID);

        AppException ex = assertThrows(AppException.class,
                () -> invoiceService.generateInvoiceQRCode(INVOICE_ID));
        assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
        verifyNoInteractions(invoicePaymentService);
    }

    @Test
    void qrCodeAllowsOwningPatient() {
        when(accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)).thenReturn(true);
        when(accessService.hasAuthority("ROLE_CASHIER")).thenReturn(false);
        when(accessService.isAdmin()).thenReturn(false);
        when(accessService.currentUserId()).thenReturn(OWNER_PATIENT_ID);

        String url = invoiceService.generateInvoiceQRCode(INVOICE_ID);
        assertEquals("https://img.vietqr.io/image/970422-123-compact2.png", url);
    }

    @Test
    void qrCodeAllowsCashier() {
        when(accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)).thenReturn(false);
        when(accessService.hasAuthority("ROLE_CASHIER")).thenReturn(true);
        when(accessService.isAdmin()).thenReturn(false);
        when(accessService.currentUserId()).thenReturn(UUID.randomUUID());

        String url = invoiceService.generateInvoiceQRCode(INVOICE_ID);
        assertEquals("https://img.vietqr.io/image/970422-123-compact2.png", url);
    }
}
