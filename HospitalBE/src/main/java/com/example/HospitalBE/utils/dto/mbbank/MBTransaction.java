package com.example.HospitalBE.utils.dto.mbbank;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class MBTransaction {
    private String postDate;
    private String transactionDate;
    private String accountNumber;
    private String creditAmount;
    private String debitAmount;
    private String currency;
    private String description;
    private String availableBalance;
    private String refNo;
    private String beneficiaryName;
    private String beneficiaryBank;
    private String beneficiaryAccount;
    private String type;

    public long getCreditAmountAsLong() {
        if (creditAmount == null || creditAmount.isBlank()) {
            return 0L;
        }
        try {
            String cleaned = creditAmount.replaceAll("[^0-9]", "");
            return cleaned.isEmpty() ? 0L : Long.parseLong(cleaned);
        } catch (Exception e) {
            return 0L;
        }
    }
}
