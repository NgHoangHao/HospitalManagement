package com.example.HospitalBE.invoice.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

/** Records a manual (cash / counter) payment for an invoice. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class RecordPaymentRequest {

    @NotNull(message = "Amount is required")
    private BigDecimal amount;

    @NotNull(message = "Payment method is required")
    private PaymentMethodInput paymentMethod;

    /** Optional free-text reference, e.g. a receipt number. */
    private String reference;

    private String note;

    public enum PaymentMethodInput {
        CASH, BANK_TRANSFER, CREDIT_CARD
    }
}
