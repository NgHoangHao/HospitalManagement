package com.example.HospitalBE.utils.dto.mbbank;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MBAccount {
    private String number;
    private String name;
    private String currency;
    private String balance;
}
