package com.example.HospitalBE.utils.dto.vietqr;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VietQRResponse {
    private String code;
    private String desc;
    private VietQRData data;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VietQRData {
        private Integer acpId;
        private String accountName;
        private String qrCode;
        private String qrDataURL;
    }
}
