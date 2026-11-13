package com.example.HospitalBE.chat.dto.response;

import com.example.HospitalBE.chat.enums.ConversationStatus;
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
public class ChatConversationResponse {
    private UUID id;
    private UUID patientId;
    private String patientName;
    private String patientAvatar;
    private UUID doctorId;
    private String doctorName;
    private String doctorAvatar;
    private String specialty;
    private String departmentName;
    private String lastMessage;
    private String lastMessageTime;
    private LocalDateTime lastMessageAt;
    private long unreadCount;
    private ConversationStatus status;
    private String lastAppointmentDate;
    private String lastAppointmentStatus;
    private boolean counterpartOnline;
    private String counterpartLastSeenAt;
}

