package com.example.HospitalBE.chat.controller;

import com.example.HospitalBE.chat.dto.request.CreateConversationRequest;
import com.example.HospitalBE.chat.dto.request.SendChatMessageRequest;
import com.example.HospitalBE.chat.dto.response.ChatConversationResponse;
import com.example.HospitalBE.chat.dto.response.ChatMessageResponse;
import com.example.HospitalBE.chat.dto.response.EligibleChatDoctorResponse;
import com.example.HospitalBE.chat.dto.response.ReadReceiptResponse;
import com.example.HospitalBE.chat.dto.response.PresenceResponse;
import com.example.HospitalBE.chat.service.PresenceService;
import com.example.HospitalBE.chat.service.ChatService;
import com.example.HospitalBE.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final PresenceService presenceService;

    /**
     * Lists all doctors who have had an appointment with the authenticated patient.
     */
    @GetMapping("/eligible-doctors")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<List<EligibleChatDoctorResponse>> getEligibleDoctors(
            @AuthenticationPrincipal Jwt jwt
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        List<EligibleChatDoctorResponse> doctors = chatService.getEligibleDoctorsForPatient(patientId);
        return ApiResponse.success(200, "Get eligible doctors for chat successfully", doctors);
    }

    /**
     * Lists all chat conversations for the authenticated patient or doctor.
     */
    @GetMapping("/conversations")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ApiResponse<List<ChatConversationResponse>> getConversations(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication
    ) {
        UUID userId = UUID.fromString(jwt.getClaimAsString("userId"));
        boolean isDoctor = isDoctorRole(authentication);
        List<ChatConversationResponse> conversations = chatService.getConversations(userId, isDoctor);
        return ApiResponse.success(200, "Get chat conversations successfully", conversations);
    }

    /**
     * Starts a new conversation (or retrieves an existing one) between a patient and a doctor
     * who have had at least one appointment together.
     */
    @PostMapping("/conversations")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ApiResponse<ChatConversationResponse> createOrGetConversation(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @RequestBody CreateConversationRequest request
    ) {
        UUID userId = UUID.fromString(jwt.getClaimAsString("userId"));
        boolean isDoctor = isDoctorRole(authentication);
        ChatConversationResponse conversation = chatService.createOrGetConversation(userId, isDoctor, request);
        return ApiResponse.success(200, "Chat conversation ready", conversation);
    }

    /**
     * Gets all messages in a conversation and marks incoming messages as read.
     */
    @GetMapping("/conversations/{conversationId}/messages")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ApiResponse<List<ChatMessageResponse>> getMessages(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal Jwt jwt
    ) {
        UUID userId = UUID.fromString(jwt.getClaimAsString("userId"));
        List<ChatMessageResponse> messages = chatService.getMessages(conversationId, userId);
        return ApiResponse.success(200, "Get conversation messages successfully", messages);
    }

    /**
     * Sends a message via REST API and broadcasts it over STOMP WebSocket to active subscribers.
     */
    @PostMapping("/conversations/{conversationId}/messages")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ApiResponse<ChatMessageResponse> sendMessage(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody SendChatMessageRequest request
    ) {
        UUID userId = UUID.fromString(jwt.getClaimAsString("userId"));
        request.setConversationId(conversationId);
        ChatMessageResponse message = chatService.sendMessage(userId, request);
        return ApiResponse.success(200, "Message sent successfully", message);
    }

    /**
     * Marks messages in a conversation as read.
     */
    @PutMapping("/conversations/{conversationId}/read")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ApiResponse<ReadReceiptResponse> markAsRead(
            @PathVariable UUID conversationId,
            @AuthenticationPrincipal Jwt jwt
    ) {
        UUID userId = UUID.fromString(jwt.getClaimAsString("userId"));
        ReadReceiptResponse receipt = chatService.markConversationAsRead(conversationId, userId);
        return ApiResponse.success(200, "Conversation marked as read", receipt);
    }

    /**
     * Current online status of everyone the caller has a conversation with.
     */
    @GetMapping("/presence")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ApiResponse<List<PresenceResponse>> getPresence(@AuthenticationPrincipal Jwt jwt) {
        UUID userId = UUID.fromString(jwt.getClaimAsString("userId"));
        return ApiResponse.success(200, "Get presence successfully", presenceService.getCounterpartPresence(userId));
    }

    private boolean isDoctorRole(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_DOCTOR".equals(a.getAuthority()));
    }
}

