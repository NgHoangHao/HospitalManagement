package com.example.HospitalBE.invoice.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.Data;

import java.math.BigDecimal;

@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class InvoiceDetailResponse {
    private java.util.UUID invoiceDetailId;
    private java.util.UUID serviceId;
    private String serviceName;
    private BigDecimal unitPrice;
    private int quantity;
    private BigDecimal lineTotal;
    private java.time.LocalDateTime createdAt;
}
