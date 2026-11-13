package com.example.HospitalBE.chat.dto.response;

import com.example.HospitalBE.chat.enums.SenderRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TypingIndicatorResponse {
    private UUID conversationId;
    private UUID senderId;
    private String senderName;
    private SenderRole senderRole;
    private boolean typing;
}

