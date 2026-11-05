package com.example.HospitalBE.invoice.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class InvoiceDetailResponse {
    private UUID invoiceDetailId;
    private UUID serviceId;
    private String serviceName;
    private BigDecimal unitPrice;
    private int quantity;
    private BigDecimal lineTotal;
    private LocalDateTime createdAt;
}
