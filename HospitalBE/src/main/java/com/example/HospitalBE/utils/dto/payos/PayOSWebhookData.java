package com.example.HospitalBE.utils.dto.payos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Verified "data" section of a PayOS webhook payload.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayOSWebhookData {
    private Long orderCode;
    private Long amount;
    private String description;
    private String reference;
    private String transactionDateTime;
    private String paymentLinkId;
    /** "00" means the transfer succeeded. */
    private String code;
    private String desc;

    public boolean isSuccess() {
        return "00".equals(code);
    }
}
