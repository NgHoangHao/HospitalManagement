package com.example.HospitalBE.config;

import lombok.extern.slf4j.Slf4j;
import com.example.HospitalBE.chat.service.PresenceService;
import org.springframework.context.annotation.Lazy;
import java.util.UUID;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Slf4j
@Configuration
@EnableWebSocketMessageBroker
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtDecoder jwtDecoder;
    private final JwtAuthenticationConverter jwtAuthenticationConverter;
    private final PresenceService presenceService;

    // @Lazy: PresenceService needs SimpMessagingTemplate, which is built from this configurer.
    public WebSocketConfig(JwtDecoder jwtDecoder,
                           JwtAuthenticationConverter jwtAuthenticationConverter,
                           @Lazy PresenceService presenceService) {
        this.jwtDecoder = jwtDecoder;
        this.jwtAuthenticationConverter = jwtAuthenticationConverter;
        this.presenceService = presenceService;
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Native WebSocket STOMP endpoint
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");

        // SockJS fallback endpoint
        registry.addEndpoint("/ws-sockjs")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor =
                        MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null) {
                    return message;
                }

                if (StompCommand.CONNECT.equals(accessor.getCommand())
                        || (StompCommand.SEND.equals(accessor.getCommand()) && accessor.getUser() == null)) {
                    String authHeader = accessor.getFirstNativeHeader("Authorization");
                    if (authHeader == null || authHeader.isBlank()) {
                        authHeader = accessor.getFirstNativeHeader("authorization");
                    }
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        String token = authHeader.substring(7).trim();
                        try {
                            Jwt jwt = jwtDecoder.decode(token);
                            AbstractAuthenticationToken authentication = jwtAuthenticationConverter.convert(jwt);
                            accessor.setUser(authentication);
                            if (StompCommand.CONNECT.equals(accessor.getCommand())
                                    && accessor.getSessionId() != null) {
                                String userId = jwt.getClaimAsString("userId");
                                if (userId != null && !userId.isBlank()) {
                                    presenceService.userConnected(
                                            UUID.fromString(userId), accessor.getSessionId());
                                }
                            }
                        } catch (Exception e) {
                            log.warn("Invalid JWT on STOMP {}: {}", accessor.getCommand(), e.getMessage());
                        }
                    }
                }
                return message;
            }
        });
    }
}

