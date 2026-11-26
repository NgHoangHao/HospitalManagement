package com.example.HospitalBE.invoice.dto.response;

import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class InvoiceDetailViewResponse {
    private UUID invoiceId;
    private String invoiceCode;
    private UUID patientId;
    private String patientName;
    private String patientPhone;
    private String patientGender;
    private UUID appointmentId;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private BigDecimal vat;
    private BigDecimal grandTotal;
    private BigDecimal paidAmount;
    private BigDecimal remainingAmount;
    private InvoiceStatus status;
    private String preferredPaymentMethod;
    private String note;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<InvoiceDetailResponse> details = new ArrayList<>();
    private List<PaymentEntryResponse> payments = new ArrayList<>();
}
