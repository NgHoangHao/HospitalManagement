package com.example.HospitalBE.utils;

import com.example.HospitalBE.utils.dto.VietQRRequest;
import com.example.HospitalBE.utils.dto.VietQRResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
public class QRCodeService {

    @Value("${vietqr.url}")
    private String url;

    @Value("${vietqr.client-id}")
    private String clientId;

    @Value("${vietqr.api-key}")
    private String apiKey;

    @Value("${vietqr.account-no}")
    private String accountNo;

    @Value("${vietqr.account-name}")
    private String accountName;

    @Value("${vietqr.acq-id}")
    private Integer acqId;

    private final RestTemplate restTemplate = new RestTemplate();

    public String generateQRCodeDataUrl(Long amount, String addInfo) {
        return generateQRCodeDataUrl(amount, addInfo, "compact2");
    }

    public String generateQRCodeText(Long amount, String addInfo) {
        VietQRResponse response = generateQRCode(amount, addInfo);
        if (response != null && "00".equals(response.getCode()) && response.getData() != null) {
            return response.getData().getQrCode();
        }
        throw new RuntimeException("Failed to create QR code:" + (response != null ? response.getDesc() : "No response received"));
    }

    public VietQRResponse generateQRCode(VietQRRequest request) {
        if (request == null) {
            request = new VietQRRequest();
        }
        if (request.getAccountNo() == null || request.getAccountNo().isBlank()) {
            request.setAccountNo(this.accountNo);
        }
        if (request.getAccountName() == null || request.getAccountName().isBlank()) {
            request.setAccountName(this.accountName);
        }
        if (request.getAcqId() == null) {
            request.setAcqId(this.acqId);
        }
        if (request.getTemplate() == null || request.getTemplate().isBlank()) {
            request.setTemplate("compact2");
        }
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-client-id", this.clientId);
        headers.set("x-api-key", this.apiKey);
        HttpEntity<VietQRRequest> entity = new HttpEntity<>(request, headers);
        try {
            log.info("Sending VietQR generation request: amount={}, addInfo={}, template={}",
                    request.getAmount(), request.getAddInfo(), request.getTemplate());

            ResponseEntity<VietQRResponse> response = restTemplate.exchange(
                    this.url,
                    HttpMethod.POST,
                    entity,
                    VietQRResponse.class
            );
            VietQRResponse body = response.getBody();
            if (body != null && !"00".equals(body.getCode())) {
                log.warn("VietQR API returned an error code: code={}, desc={}", body.getCode(), body.getDesc());
            }
            return body;
        } catch (Exception e) {
            log.error("Error calling VietQR API: {}", e.getMessage(), e);
            throw new RuntimeException("Unable to generate VietQR code: " + e.getMessage(), e);
        }
    }

    public VietQRResponse generateQRCode(Long amount, String addInfo) {
        return generateQRCode(amount, addInfo, "compact2");
    }

    public VietQRResponse generateQRCode(Long amount, String addInfo, String template) {
        VietQRRequest request = VietQRRequest.builder()
                .accountNo(this.accountNo)
                .accountName(this.accountName)
                .acqId(this.acqId)
                .amount(amount)
                .addInfo(addInfo)
                .template(template != null && !template.isBlank() ? template : "compact2")
                .build();
        return generateQRCode(request);
    }

    public String generateQRCodeDataUrl(Long amount, String addInfo, String template) {
        VietQRResponse response = generateQRCode(amount, addInfo, template);
        if (response != null && "00".equals(response.getCode()) && response.getData() != null) {
            return response.getData().getQrDataURL();
        }
        throw new RuntimeException("QR code generation failed: " + (response != null ? response.getDesc() : "No response received"));
    }

}