package com.example.HospitalBE.invoice.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

/**
 * Confirms a cash payment at the counter for an invoice the patient already
 * routed to the cashier. The invoice, patient and service lines are taken from
 * the path/entity, so the request only carries the payment itself.
 */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class UpdateInvoiceRequest {

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    private BigDecimal amount;

    /** Optional free-text reference, e.g. a receipt number. */
    private String reference;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;
}
