package com.example.HospitalBE.invoice.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** One row of the payment history shown on the invoice detail page. */
@Data
public class PaymentEntryResponse {
    private java.util.UUID paymentId;
    private BigDecimal amount;
    private String paymentMethod;
    private String transactionId;
    private boolean success;
    private String reason;
    private String status;
    private LocalDateTime createdAt;
}
