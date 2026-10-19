package com.example.HospitalBE.utils.dto.mbbank;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class MBBankData {
    private List<MBAccount> accounts;
    private String mainAccount;
    private List<MBTransaction> transactions;
    private MBBalance balance;
}
