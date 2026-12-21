package com.example.HospitalBE.appointment.dto.response;

import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookSlotResponse {
    private String slotId;
    private AppointmentStatus status;
    private UUID patientId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer queueNumber;
    private long lockExpiresAt;
    private long remainingSeconds;
    private String message;
    private String qrCodeUrl;
    private String transferContent;
    private Long amount;
    /** PayOS order code of this booking. */
    private Long orderCode;
    /** PayOS hosted checkout page (alternative to scanning the QR). */
    private String checkoutUrl;
    /** Raw VietQR string from PayOS (for FE-side QR rendering if preferred). */
    private String paymentQrCode;
}
