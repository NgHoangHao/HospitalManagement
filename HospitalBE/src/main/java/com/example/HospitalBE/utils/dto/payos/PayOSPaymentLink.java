package com.example.HospitalBE.utils.dto.payos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Payment link created by PayOS (POST /v2/payment-requests).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayOSPaymentLink {
    private Long orderCode;
    private Long amount;
    private String description;
    private String paymentLinkId;
    private String status;
    private String checkoutUrl;
    /** Raw VietQR (EMVCo) string returned by PayOS. */
    private String qrCode;
    private String bin;
    private String accountNumber;
    private String accountName;
}
