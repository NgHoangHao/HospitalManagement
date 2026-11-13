package com.example.HospitalBE.chat.service;

import com.example.HospitalBE.chat.dto.response.PresenceResponse;
import com.example.HospitalBE.chat.repository.ChatConversationRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.time.Instant;
import java.util.*;

/**
 * Tracks which users have at least one open STOMP session.
 *
 * <p>Redis layout:
 * <ul>
 *   <li>{@code presence:user:{userId}}  - SET of the user's STOMP session ids (one per tab)</li>
 *   <li>{@code presence:session:{sid}}  - userId owning that session (to resolve disconnects)</li>
 *   <li>{@code presence:lastseen:{id}}  - ISO instant of the last disconnect</li>
 * </ul>
 * A user is online while the session set is non-empty, so several tabs work correctly.
 * Changes are pushed only to the user's chat counterparts on
 * {@code /topic/chat/user/{counterpartId}/presence}.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PresenceService {

    private static final String USER_SESSIONS = "presence:user:";
    private static final String SESSION_USER = "presence:session:";
    private static final String LAST_SEEN = "presence:lastseen:";

    private final StringRedisTemplate redis;
    private final SimpMessagingTemplate messagingTemplate;
    private final ChatConversationRepository conversationRepository;

    /** Sessions do not survive a server restart, so drop stale entries left by a crash. */
    @PostConstruct
    void clearStaleSessions() {
        try {
            Set<String> keys = new HashSet<>();
            Optional.ofNullable(redis.keys(USER_SESSIONS + "*")).ifPresent(keys::addAll);
            Optional.ofNullable(redis.keys(SESSION_USER + "*")).ifPresent(keys::addAll);
            if (!keys.isEmpty()) {
                redis.delete(keys);
            }
        } catch (Exception e) {
            log.warn("Could not clear stale presence keys: {}", e.getMessage());
        }
    }

    public void userConnected(UUID userId, String sessionId) {
        String userKey = USER_SESSIONS + userId;
        redis.opsForSet().add(userKey, sessionId);
        redis.opsForValue().set(SESSION_USER + sessionId, userId.toString());
        Long size = redis.opsForSet().size(userKey);
        if (size != null && size == 1) {
            broadcast(userId);
        }
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        String sessionId = event.getSessionId();
        String userIdStr = redis.opsForValue().get(SESSION_USER + sessionId);
        if (userIdStr == null) {
            return;
        }
        redis.delete(SESSION_USER + sessionId);
        UUID userId = UUID.fromString(userIdStr);
        String userKey = USER_SESSIONS + userId;
        redis.opsForSet().remove(userKey, sessionId);
        Long remaining = redis.opsForSet().size(userKey);
        if (remaining == null || remaining == 0) {
            redis.opsForValue().set(LAST_SEEN + userId, Instant.now().toString());
            broadcast(userId);
        }
    }

    public PresenceResponse getStatus(UUID userId) {
        Long sessions = redis.opsForSet().size(USER_SESSIONS + userId);
        return PresenceResponse.builder()
                .userId(userId)
                .online(sessions != null && sessions > 0)
                .lastSeenAt(redis.opsForValue().get(LAST_SEEN + userId))
                .build();
    }

    /** Presence of everyone the user has a conversation with. */
    public List<PresenceResponse> getCounterpartPresence(UUID userId) {
        return counterpartsOf(userId).stream().map(this::getStatus).toList();
    }

    private Set<UUID> counterpartsOf(UUID userId) {
        Set<UUID> ids = new LinkedHashSet<>();
        ids.addAll(conversationRepository.findDoctorIdsByPatientId(userId));
        ids.addAll(conversationRepository.findPatientIdsByDoctorId(userId));
        return ids;
    }

    private void broadcast(UUID userId) {
        PresenceResponse payload = getStatus(userId);
        for (UUID counterpart : counterpartsOf(userId)) {
            messagingTemplate.convertAndSend("/topic/chat/user/" + counterpart + "/presence", payload);
        }
    }
}

