package com.example.HospitalBE.utils.dto.mbbank;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class MBBankSyncResponse {
    private Boolean success;
    private String message;
    private MBBankData data;
}
