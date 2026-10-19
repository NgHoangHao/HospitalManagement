package com.example.HospitalBE.utils.dto.mbbank;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MBBankSyncRequest {
    private String username;
    private String password;
    private String fromDate;
    private String toDate;
}
