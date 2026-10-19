package com.example.HospitalBE.utils;

import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.utils.dto.mbbank.MBBankSyncRequest;
import com.example.HospitalBE.utils.dto.mbbank.MBBankSyncResponse;
import com.example.HospitalBE.utils.dto.mbbank.MBTransaction;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MBBankService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Value("${mbbank.api.url:https://apimb.qtm.io.vn/api/full-sync}")
    private String apiUrl;

    @Value("${mbbank.username:MB074204010651}")
    private String username;

    @Value("${mbbank.password:••••••••}")
    private String password;

    private final WebClient.Builder webClientBuilder;

    public List<MBTransaction> fetchTodayTransactions() {
        LocalDate today = LocalDate.now(ZONE);
        return fetchTransactions(today, today);
    }

    public List<MBTransaction> fetchTransactions(LocalDate fromDate, LocalDate toDate) {
        String fromStr = fromDate.format(DATE_FORMATTER);
        String toStr = toDate.format(DATE_FORMATTER);

        MBBankSyncRequest requestBody = MBBankSyncRequest.builder()
                .username(this.username)
                .password(this.password)
                .fromDate(fromStr)
                .toDate(toStr)
                .build();

        try {
            log.info("Fetching MBBank transactions: url={}, username={}, fromDate={}, toDate={}",
                    apiUrl, username, fromStr, toStr);

            WebClient webClient = webClientBuilder.build();
            MBBankSyncResponse response = webClient.post()
                    .uri(apiUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(MBBankSyncResponse.class)
                    .timeout(Duration.ofSeconds(15))
                    .block();

            if (response != null && Boolean.TRUE.equals(response.getSuccess()) && response.getData() != null) {
                List<MBTransaction> list = response.getData().getTransactions();
                log.info("MBBank API returned {} transactions.", list != null ? list.size() : 0);
                return list != null ? list : Collections.emptyList();
            }

            log.warn("MBBank API call unsuccessful: {}", response != null ? response.getMessage() : "null response");
            return Collections.emptyList();
        } catch (Exception e) {
            log.error("Failed to fetch MBBank transactions: {}", e.getMessage(), e);
            throw new BusinessException("Lỗi kết nối tới ngân hàng MBBank: " + e.getMessage());
        }
    }
}
