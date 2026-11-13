package com.example.HospitalBE.chat.controller;

import com.example.HospitalBE.chat.dto.request.SendChatMessageRequest;
import com.example.HospitalBE.chat.dto.request.TypingIndicatorRequest;
import com.example.HospitalBE.chat.service.ChatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.UUID;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final ChatService chatService;

    /**
     * STOMP endpoint: /app/chat.sendMessage
     * Saves the message and broadcasts to /topic/chat/{conversationId} and /topic/chat/user/{userId}.
     */
    @MessageMapping("/chat.sendMessage")
    public void sendMessage(
            @Payload SendChatMessageRequest request,
            Principal principal
    ) {
        UUID userId = extractUserId(principal);
        if (userId == null) {
            log.warn("Rejected STOMP /chat.sendMessage: unauthenticated principal");
            return;
        }
        chatService.sendMessage(userId, request);
    }

    /**
     * STOMP endpoint: /app/chat.read
     * Marks messages in the conversation as read and broadcasts to /topic/chat/{conversationId}/read.
     */
    @MessageMapping("/chat.read")
    public void markRead(
            @Payload SendChatMessageRequest request,
            Principal principal
    ) {
        UUID userId = extractUserId(principal);
        if (userId == null || request == null || request.getConversationId() == null) {
            return;
        }
        chatService.markConversationAsRead(request.getConversationId(), userId);
    }

    /**
     * STOMP endpoint: /app/chat.typing
     * Broadcasts typing indicator to /topic/chat/{conversationId}/typing.
     */
    @MessageMapping("/chat.typing")
    public void typing(
            @Payload TypingIndicatorRequest request,
            Principal principal
    ) {
        UUID userId = extractUserId(principal);
        if (userId == null || request == null) {
            return;
        }
        chatService.broadcastTyping(userId, request);
    }

    private UUID extractUserId(Principal principal) {
        if (principal instanceof Authentication auth && auth.getPrincipal() instanceof Jwt jwt) {
            String userIdStr = jwt.getClaimAsString("userId");
            if (userIdStr != null && !userIdStr.isBlank()) {
                return UUID.fromString(userIdStr);
            }
        }
        if (principal != null && principal.getName() != null) {
            try {
                return UUID.fromString(principal.getName());
            } catch (IllegalArgumentException ignored) {
            }
        }
        return null;
    }
}

