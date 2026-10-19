package com.example.HospitalBE.utils.dto.vietqr;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VietQRRequest {
    private String accountNo;
    private String accountName;
    private Integer acqId;
    private Long amount;
    private String addInfo;
    private String format;
    private String template;
}
