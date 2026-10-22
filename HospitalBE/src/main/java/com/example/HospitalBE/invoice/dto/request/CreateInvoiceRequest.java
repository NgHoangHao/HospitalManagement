package com.example.HospitalBE.invoice.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateInvoiceRequest {

    @NotNull(message = "Patient ID must not be null")
    private UUID patientId;

    @PositiveOrZero(message = "Discount amount must be greater than or equal to 0")
    private BigDecimal discountAmount;

    @PositiveOrZero(message = "VAT must be greater than or equal to 0")
    private BigDecimal vat;

    @NotEmpty(message = "Service IDs list must not be empty")
    private List<UUID> serviceIds;
}
