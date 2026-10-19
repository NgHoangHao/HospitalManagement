package com.example.HospitalBE.utils.dto.mbbank;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MBBalance {
    private String totalBalance;
    private String currencyEquivalent;
}
