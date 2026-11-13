package com.example.HospitalBE.chat.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PresenceResponse {
    private UUID userId;
    private boolean online;
    /** ISO-8601 instant of the last time the user had no open connection; null if unknown. */
    private String lastSeenAt;
}

