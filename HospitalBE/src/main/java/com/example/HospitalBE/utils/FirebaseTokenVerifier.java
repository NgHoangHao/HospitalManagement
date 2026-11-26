package com.example.HospitalBE.utils;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

/**
 * Verifies Firebase Authentication ID tokens (signature, issuer, audience and expiry)
 * against Google's public keys, as described in the Firebase "verify ID tokens" guide.
 */
@Slf4j
@Component
public class FirebaseTokenVerifier {
    @Value("${firebase.JWK_SET_URI}")
    private String JWK_SET_URI;
    @Value("${firebase.ISSUER_PREFIX}")
    private String ISSUER_PREFIX;

    private final String projectId;
    private volatile JwtDecoder decoder;

    public FirebaseTokenVerifier(@Value("${firebase.project-id:}") String projectId) {
        this.projectId = projectId;
    }

    public Jwt verify(String idToken) {
        if (projectId == null || projectId.isBlank()) {
            log.error("Firebase project id is not configured (firebase.project-id)");
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
        try {
            return decoder().decode(idToken);
        } catch (Exception e) {
            log.warn("Firebase ID token verification failed: {}", e.getMessage());
            throw new AppException(ErrorCode.FIREBASE_TOKEN_INVALID);
        }
    }

    private JwtDecoder decoder() {
        if (decoder == null) {
            synchronized (this) {
                if (decoder == null) {
                    NimbusJwtDecoder nimbus = NimbusJwtDecoder.withJwkSetUri(JWK_SET_URI)
                            .jwsAlgorithm(SignatureAlgorithm.RS256)
                            .build();
                    OAuth2TokenValidator<Jwt> audience = jwt -> jwt.getAudience() != null
                            && jwt.getAudience().contains(projectId)
                            ? OAuth2TokenValidatorResult.success()
                            : OAuth2TokenValidatorResult.failure(
                                    new OAuth2Error("invalid_token", "Invalid audience", null));
                    nimbus.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                            JwtValidators.createDefaultWithIssuer(ISSUER_PREFIX + projectId), audience));
                    decoder = nimbus;
                }
            }
        }
        return decoder;
    }
}

