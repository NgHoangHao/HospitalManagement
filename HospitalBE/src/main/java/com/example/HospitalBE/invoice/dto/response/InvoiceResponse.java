package com.example.HospitalBE.invoice.dto.response;

import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.payment.dto.response.PaymentResponse;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonAutoDetect;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class InvoiceResponse {
    private UUID invoiceId;
    private String invoiceCode;
    private UUID patientId;
    private UUID appointmentId;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private BigDecimal vat;
    private BigDecimal grandTotal;
    private InvoiceStatus status;
    private String preferredPaymentMethod;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<PaymentResponse> payments;
    private List<InvoiceDetailResponse> details;
}
