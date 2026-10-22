package com.example.HospitalBE.invoice.dto.response;

import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceResponse {
    private UUID invoiceId;
    private UUID patientId;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private BigDecimal vat;
    private BigDecimal grandTotal;
    private InvoiceStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<InvoiceDetailResponse> details;
}
