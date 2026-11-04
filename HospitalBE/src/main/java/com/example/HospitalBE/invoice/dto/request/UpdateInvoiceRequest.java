package com.example.HospitalBE.invoice.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/** Replaces the billable services of a PENDING invoice. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class UpdateInvoiceRequest {

    private UUID patientId;

    private List<UUID> serviceIds;

    private BigDecimal discountAmount;

    private BigDecimal vat;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;
}
