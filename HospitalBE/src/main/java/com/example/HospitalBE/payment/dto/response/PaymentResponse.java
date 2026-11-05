package com.example.HospitalBE.payment.dto.response;

import com.example.HospitalBE.payment.enums.PaymentMethod;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResponse {

    private UUID paymentId;

    private PaymentMethod paymentMethod;

    private String transactionId;

    @JsonProperty("isSuccess")
    private boolean isSuccess;

    private LocalDateTime createdAt;
}
