package com.example.HospitalBE.utils.dto.payos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Current state of a PayOS payment link (GET /v2/payment-requests/{orderCode}).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayOSPaymentInfo {
    private Long orderCode;
    private Long amount;
    private Long amountPaid;
    /** PENDING | PAID | PROCESSING | CANCELLED | EXPIRED */
    private String status;
    /** Bank reference of the first transaction, if any. */
    private String reference;

    public boolean isPaid() {
        return "PAID".equalsIgnoreCase(status);
    }
}
