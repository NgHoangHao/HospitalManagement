package com.example.HospitalBE.utils;

import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentInfo;
import com.example.HospitalBE.utils.dto.payos.PayOSPaymentLink;
import com.example.HospitalBE.utils.dto.payos.PayOSWebhookData;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

/**
 * Thin client for the PayOS merchant API (https://payos.vn/docs).
 *
 * <p>Credentials come from {@code payos.client-id}, {@code payos.api-key} and
 * {@code payos.checksum-key} (mapped to PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY).</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PayOSService {

    private static final String BASE_URL = "https://api-merchant.payos.vn";
    private static final Duration TIMEOUT = Duration.ofSeconds(15);
    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Value("${payos.client-id:}")
    private String clientId;

    @Value("${payos.api-key:}")
    private String apiKey;

    @Value("${payos.checksum-key:}")
    private String checksumKey;

    /** Optional: when set, the webhook URL is registered with PayOS on startup. */
    @Value("${payos.webhook-url:}")
    private String webhookUrl;

    private final WebClient.Builder webClientBuilder;

    public boolean isConfigured() {
        return notBlank(clientId) && notBlank(apiKey) && notBlank(checksumKey);
    }

    // ------------------------------------------------------------------
    // Payment links
    // ------------------------------------------------------------------

    public PayOSPaymentLink createPaymentLink(long orderCode,
                                              long amount,
                                              String description,
                                              String returnUrl,
                                              String cancelUrl,
                                              Long expiredAtEpochSeconds) {
        ensureConfigured();
        String signature = hmacSha256("amount=" + amount
                + "&cancelUrl=" + cancelUrl
                + "&description=" + description
                + "&orderCode=" + orderCode
                + "&returnUrl=" + returnUrl);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("orderCode", orderCode);
        body.put("amount", amount);
        body.put("description", description);
        body.put("returnUrl", returnUrl);
        body.put("cancelUrl", cancelUrl);
        if (expiredAtEpochSeconds != null) {
            body.put("expiredAt", expiredAtEpochSeconds);
        }
        body.put("signature", signature);

        JsonNode data = call("POST", "/v2/payment-requests", body);
        return PayOSPaymentLink.builder()
                .orderCode(data.path("orderCode").asLong(orderCode))
                .amount(data.path("amount").asLong(amount))
                .description(text(data, "description"))
                .paymentLinkId(text(data, "paymentLinkId"))
                .status(text(data, "status"))
                .checkoutUrl(text(data, "checkoutUrl"))
                .qrCode(text(data, "qrCode"))
                .bin(text(data, "bin"))
                .accountNumber(text(data, "accountNumber"))
                .accountName(text(data, "accountName"))
                .build();
    }

    public PayOSPaymentInfo getPaymentLinkInfo(long orderCode) {
        ensureConfigured();
        JsonNode data = call("GET", "/v2/payment-requests/" + orderCode, null);
        String reference = null;
        JsonNode txs = data.path("transactions");
        if (txs.isArray() && !txs.isEmpty()) {
            reference = text(txs.get(0), "reference");
        }
        return PayOSPaymentInfo.builder()
                .orderCode(data.path("orderCode").asLong(orderCode))
                .amount(data.path("amount").asLong(0))
                .amountPaid(data.path("amountPaid").asLong(0))
                .status(text(data, "status"))
                .reference(reference)
                .build();
    }

    /** Best effort: never throws, so callers can use it while releasing slots. */
    public void cancelPaymentLinkQuietly(long orderCode, String reason) {
        if (!isConfigured()) {
            return;
        }
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("cancellationReason", reason);
            call("POST", "/v2/payment-requests/" + orderCode + "/cancel", body);
            log.info("PayOS payment link {} cancelled ({})", orderCode, reason);
        } catch (Exception e) {
            log.warn("Could not cancel PayOS payment link {}: {}", orderCode, e.getMessage());
        }
    }

    // ------------------------------------------------------------------
    // Webhook
    // ------------------------------------------------------------------

    /**
     * Parses a raw webhook body and checks its HMAC-SHA256 signature.
     *
     * @throws BusinessException when the payload is malformed or the signature does not match
     */
    public PayOSWebhookData verifyWebhook(String rawBody) {
        if (!notBlank(checksumKey)) {
            throw new BusinessException("PayOS checksum key is not configured");
        }
        JsonNode root;
        try {
            root = MAPPER.readTree(rawBody);
        } catch (Exception e) {
            throw new BusinessException("Invalid PayOS webhook payload");
        }
        JsonNode data = root == null ? null : root.get("data");
        String signature = root == null ? null : text(root, "signature");
        if (data == null || !data.isObject() || signature == null) {
            throw new BusinessException("Invalid PayOS webhook payload");
        }
        String expected = hmacSha256(toSortedQueryString(data));
        if (!MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8),
                signature.toLowerCase().getBytes(StandardCharsets.UTF_8))) {
            throw new BusinessException("Invalid PayOS webhook signature");
        }
        return PayOSWebhookData.builder()
                .orderCode(data.path("orderCode").asLong(-1))
                .amount(data.path("amount").asLong(0))
                .description(text(data, "description"))
                .reference(text(data, "reference"))
                .transactionDateTime(text(data, "transactionDateTime"))
                .paymentLinkId(text(data, "paymentLinkId"))
                .code(text(data, "code"))
                .desc(text(data, "desc"))
                .build();
    }

    /** Registers {@code payos.webhook-url} with PayOS when the app starts (optional). */
    @EventListener(ApplicationReadyEvent.class)
    public void registerWebhookOnStartup() {
        if (!isConfigured()) {
            log.warn("PayOS is not configured (payos.client-id / payos.api-key / payos.checksum-key). Online booking payment is disabled.");
            return;
        }
        if (!notBlank(webhookUrl)) {
            return;
        }
        try {
            call("POST", "/confirm-webhook", Map.of("webhookUrl", webhookUrl));
            log.info("PayOS webhook registered: {}", webhookUrl);
        } catch (Exception e) {
            log.warn("Could not register PayOS webhook {}: {}", webhookUrl, e.getMessage());
        }
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private JsonNode call(String method, String path, Object body) {
        String raw;
        try {
            WebClient client = webClientBuilder.build();
            WebClient.RequestBodySpec spec = client.method(org.springframework.http.HttpMethod.valueOf(method))
                    .uri(BASE_URL + path)
                    .header("x-client-id", clientId)
                    .header("x-api-key", apiKey)
                    .accept(MediaType.APPLICATION_JSON);
            if (body != null) {
                spec.contentType(MediaType.APPLICATION_JSON).bodyValue(MAPPER.writeValueAsString(body));
            }
            raw = spec.retrieve().bodyToMono(String.class).timeout(TIMEOUT).block();
        } catch (WebClientResponseException e) {
            log.error("PayOS {} {} failed: HTTP {} {}", method, path, e.getStatusCode(), e.getResponseBodyAsString());
            throw new BusinessException("PayOS request failed: HTTP " + e.getStatusCode().value());
        } catch (Exception e) {
            log.error("PayOS {} {} failed: {}", method, path, e.getMessage());
            throw new BusinessException("Failed to connect to PayOS: " + e.getMessage());
        }

        JsonNode root;
        try {
            root = MAPPER.readTree(raw == null ? "" : raw);
        } catch (Exception e) {
            throw new BusinessException("Invalid response from PayOS");
        }
        String code = root == null ? null : text(root, "code");
        if (!"00".equals(code)) {
            String desc = root == null ? null : text(root, "desc");
            log.error("PayOS {} {} returned code={} desc={}", method, path, code, desc);
            throw new BusinessException("PayOS error " + code + ": " + desc);
        }
        JsonNode data = root.get("data");
        return data == null || data.isNull() ? MAPPER.createObjectNode() : data;
    }

    /** key1=value1&key2=value2 with keys sorted alphabetically (PayOS signature format). */
    private static String toSortedQueryString(JsonNode data) {
        Map<String, String> sorted = new TreeMap<>();
        Iterator<Map.Entry<String, JsonNode>> it = data.fields();
        while (it.hasNext()) {
            Map.Entry<String, JsonNode> e = it.next();
            JsonNode v = e.getValue();
            String value;
            if (v == null || v.isNull() || v.isMissingNode()) {
                value = "";
            } else if (v.isValueNode()) {
                value = v.asText();
                if ("null".equals(value) || "undefined".equals(value)) {
                    value = "";
                }
            } else {
                value = v.toString();
            }
            sorted.put(e.getKey(), value);
        }
        StringBuilder sb = new StringBuilder();
        sorted.forEach((k, v) -> {
            if (sb.length() > 0) sb.append('&');
            sb.append(k).append('=').append(v);
        });
        return sb.toString();
    }

    private String hmacSha256(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(checksumKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Cannot compute PayOS signature", e);
        }
    }

    private void ensureConfigured() {
        if (!isConfigured()) {
            throw new BusinessException("PayOS is not configured. Please set PAYOS_CLIENT_ID, PAYOS_API_KEY and PAYOS_CHECKSUM_KEY.");
        }
    }

    private static String text(JsonNode node, String field) {
        JsonNode v = node == null ? null : node.get(field);
        return v == null || v.isNull() ? null : v.asText();
    }

    /** VietQR image of the PayOS payment account, so the FE can keep rendering an {@code <img>}. */
    public static String buildQrImageUrl(PayOSPaymentLink link, long amount, String description) {
        if (link == null || link.getBin() == null || link.getAccountNumber() == null) {
            return null;
        }
        StringBuilder url = new StringBuilder("https://img.vietqr.io/image/")
                .append(link.getBin()).append('-').append(link.getAccountNumber()).append("-compact2.png")
                .append("?amount=").append(amount)
                .append("&addInfo=").append(URLEncoder.encode(description != null ? description : "", StandardCharsets.UTF_8));
        if (link.getAccountName() != null) {
            url.append("&accountName=").append(URLEncoder.encode(link.getAccountName(), StandardCharsets.UTF_8));
        }
        return url.toString();
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }
}
