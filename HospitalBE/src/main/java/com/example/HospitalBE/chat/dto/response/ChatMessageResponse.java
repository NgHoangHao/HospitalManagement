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
public class ChatMessageResponse {
    private UUID id;
    private UUID conversationId;
    private UUID senderId;
    private String senderName;
    private SenderRole senderRole;
    private String text;
    private String timestamp;
    private LocalDateTime createdAt;
    // Lombok exposes `boolean isRead` as JSON "read"; the frontend expects "isRead".
    @com.fasterxml.jackson.annotation.JsonProperty("isRead")
    private boolean isRead;
    private String attachmentUrl;
}

