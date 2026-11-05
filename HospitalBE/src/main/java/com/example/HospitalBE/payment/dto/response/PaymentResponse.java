package com.example.HospitalBE.payment.dto.response;

import com.example.HospitalBE.payment.enums.PaymentMethod;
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

    private boolean isSuccess;

    private LocalDateTime createdAt;
}
