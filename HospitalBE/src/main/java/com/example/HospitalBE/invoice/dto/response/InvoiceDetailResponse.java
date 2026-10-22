package com.example.HospitalBE.invoice.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceDetailResponse {
    private UUID invoiceDetailId;
    private UUID serviceId;
    private String serviceName;
    private BigDecimal unitPrice;
    private LocalDateTime createdAt;
}
