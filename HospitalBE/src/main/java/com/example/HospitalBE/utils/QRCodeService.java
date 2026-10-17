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

    /**
     * Tạo mã QR với request tuỳ chỉnh đầy đủ
     *
     * @param
     * amount VietQRRequest
     * @return VietQRResponse
     */

    public String generateQRCodeDataUrl(Long amount, String addInfo) {
        return generateQRCodeDataUrl(amount, addInfo, "compact2");
    }


    public String generateQRCodeText(Long amount, String addInfo) {
        VietQRResponse response = generateQRCode(amount, addInfo);
        if (response != null && "00".equals(response.getCode()) && response.getData() != null) {
            return response.getData().getQrCode();
        }
        throw new RuntimeException("Tạo mã QR thất bại: " + (response != null ? response.getDesc() : "Không nhận được phản hồi"));
    }
    
    public VietQRResponse generateQRCode(VietQRRequest request) {
        if (request == null) {
            request = new VietQRRequest();
        }

        // Tự động điền các thông số mặc định từ file cấu hình nếu chưa có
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
            log.info("Gửi yêu cầu tạo VietQR: amount={}, addInfo={}, template={}", 
                    request.getAmount(), request.getAddInfo(), request.getTemplate());

            ResponseEntity<VietQRResponse> response = restTemplate.exchange(
                    this.url,
                    HttpMethod.POST,
                    entity,
                    VietQRResponse.class
            );

            VietQRResponse body = response.getBody();
            if (body != null && !"00".equals(body.getCode())) {
                log.warn("VietQR API trả về mã lỗi: code={}, desc={}", body.getCode(), body.getDesc());
            }

            return body;
        } catch (Exception e) {
            log.error("Lỗi khi gọi VietQR API: {}", e.getMessage(), e);
            throw new RuntimeException("Không thể tạo mã VietQR: " + e.getMessage(), e);
        }
    }

    /**
     * Tạo mã VietQR theo số tiền và nội dung chuyển tiền (mặc định mẫu template "compact2")
     *
     * @param amount Số tiền thanh toán
     * @param addInfo Nội dung chuyển tiền
     * @return VietQRResponse
     */
    public VietQRResponse generateQRCode(Long amount, String addInfo) {
        return generateQRCode(amount, addInfo, "compact2");
    }

    /**
     * Tạo mã VietQR theo số tiền, nội dung chuyển tiền và template tuỳ chọn
     *
     * @param amount Số tiền thanh toán
     * @param addInfo Nội dung chuyển tiền
     * @param template compact2, compact, qr_only, print
     * @return VietQRResponse
     */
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

    /**
     * Tạo mã VietQR và trả về trực tiếp Data URL dạng Base64 (data:image/png;base64,...)
     *
     * @param amount Số tiền thanh toán
     * @param addInfo Nội dung chuyển tiền
     * @return Chuỗi Data URL Base64 để hiển thị thẻ <img src="..." />
     */

    /**
     * Tạo mã VietQR và trả về trực tiếp Data URL dạng Base64 với template tuỳ chọn
     *
     * @param amount Số tiền thanh toán
     * @param addInfo Nội dung chuyển tiền
     * @param template compact2, compact, qr_only, print
     * @return Chuỗi Data URL Base64
     */
    public String generateQRCodeDataUrl(Long amount, String addInfo, String template) {
        VietQRResponse response = generateQRCode(amount, addInfo, template);
        if (response != null && "00".equals(response.getCode()) && response.getData() != null) {
            return response.getData().getQrDataURL();
        }
        throw new RuntimeException("Tạo mã QR thất bại: " + (response != null ? response.getDesc() : "Không nhận được phản hồi"));
    }

    /**
     * Lấy chuỗi raw text VietQR (chuỗi chuẩn EMVCo)
     *
     * @param amount Số tiền thanh toán
     * @param addInfo Nội dung chuyển tiền
     * @return Chuỗi mã QR dạng văn bản
     */
    
}
