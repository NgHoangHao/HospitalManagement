package com.example.HospitalBE.chat.dto.response;

import com.example.HospitalBE.chat.enums.SenderRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReadReceiptResponse {
    private UUID conversationId;
    private UUID readerId;
    private SenderRole readerRole;
    private LocalDateTime readAt;
}

