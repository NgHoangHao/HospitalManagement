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
    private long lockExpiresAt; // epoch milliseconds
    private long remainingSeconds;
    private String message;
    private String qrCodeUrl;
    private String transferContent;
    private Long amount;
}
