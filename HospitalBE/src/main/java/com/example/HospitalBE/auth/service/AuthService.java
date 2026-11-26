package com.example.HospitalBE.auth.service;

import com.example.HospitalBE.auth.dto.*;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.auth.repository.AuthRepository;
import com.example.HospitalBE.user.enums.PatientStatus;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.utils.EmailService;
import com.example.HospitalBE.utils.FirebaseTokenVerifier;
import com.example.HospitalBE.utils.JwtUtil;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final StringRedisTemplate redisTemplate;
    private final JwtUtil jwtUtil;
    private final FirebaseTokenVerifier firebaseTokenVerifier;

    @Value("${app.auth.demo-otp.enabled:true}")
    private boolean demoOtpEnabled = true;

    @Value("${app.auth.demo-otp.domain:@hospital.com}")
    private String demoOtpDomain = "@hospital.com";

    @Value("${app.auth.demo-otp.code:123456}")
    private String demoOtpCode = "123456";

    private static final String OTP_PREFIX = "OTP:";
    private static final String REFRESH_TOKEN_PREFIX = "RT:";
    private static final long OTP_EXPIRATION_MINUTES = 5;
    private static final long REFRESH_TOKEN_EXPIRATION_DAYS = 7;

    public void issueOtp(String email, String purpose) throws MessagingException {
        if (demoOtpEnabled
                && email != null
                && demoOtpDomain != null
                && !demoOtpDomain.isBlank()
                && email.trim().toLowerCase(Locale.ROOT).endsWith(demoOtpDomain.trim().toLowerCase(Locale.ROOT))) {
            redisTemplate.opsForValue().set(
                    OTP_PREFIX + email,
                    demoOtpCode,
                    OTP_EXPIRATION_MINUTES,
                    TimeUnit.MINUTES
            );
            log.info("Demo OTP issued for email={} purpose={}", email, purpose);
            return;
        }
        String otp = String.format("%06d", new Random().nextInt(1_000_000));
        redisTemplate.opsForValue().set(
                OTP_PREFIX + email,
                otp,
                OTP_EXPIRATION_MINUTES,
                TimeUnit.MINUTES
        );
        emailService.sendOtpEmail(email, otp, purpose);
    }

    @Transactional
    public void loginAndSendOtp(LoginRequest request) throws MessagingException {
        User user = authRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(ErrorCode.PASSWORD_IS_WRONG);
        }
        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new AppException(ErrorCode.USER_IS_INACTIVE);
        }
        issueOtp(request.getEmail(), "LOGIN");
    }

    @Transactional
    public AuthResponse verifyOtp(OtpCheckRequest request) {
        String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + request.getEmail());
        if (savedOtp == null || !savedOtp.equals(request.getOtp())) {
            throw new AppException(ErrorCode.OTP_IS_WRONGOREXPIRED);
        }
        redisTemplate.delete(OTP_PREFIX + request.getEmail());
        User user = authRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return issueTokens(user);
    }

    @Transactional
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        Jwt firebaseToken = firebaseTokenVerifier.verify(request.getIdToken());
        String email = firebaseToken.getClaimAsString("email");
        if (email == null || email.isBlank()) {
            throw new AppException(ErrorCode.FIREBASE_TOKEN_INVALID);
        }
        if (!Boolean.TRUE.equals(firebaseToken.getClaimAsBoolean("email_verified"))) {
            throw new AppException(ErrorCode.GOOGLE_EMAIL_NOT_VERIFIED);
        }
        User user = authRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new AppException(ErrorCode.USER_IS_INACTIVE);
        }
        log.info("Google login successful email={}", email);
        return issueTokens(user);
    }

    private AuthResponse issueTokens(User user) {
        List<String> roles = user.getRoles().stream()
                .map(com.example.HospitalBE.role.entity.Role::getRoleName)
                .collect(Collectors.toList());
        String accessToken = jwtUtil.generateToken(user.getUserId(), user.getEmail(), roles);
        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());
        redisTemplate.opsForValue().set(
                REFRESH_TOKEN_PREFIX + user.getEmail(),
                refreshToken,
                REFRESH_TOKEN_EXPIRATION_DAYS,
                TimeUnit.DAYS
        );
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .roles(roles)
                .build();
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String incomingRefreshToken = request.getRefreshToken();
        String username;
        try {
            username = jwtUtil.extractUsername(incomingRefreshToken);
        } catch (Exception e) {
            throw new AppException(ErrorCode.REFRESH_TOKEN_INVALID);
        }
        String storedRefreshToken = redisTemplate.opsForValue().get(REFRESH_TOKEN_PREFIX + username);
        if (storedRefreshToken == null || !storedRefreshToken.equals(incomingRefreshToken)) {
            throw new AppException(ErrorCode.REFRESH_TOKEN_INVALID);
        }
        User user = authRepository.findByEmail(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        List<String> roles = user.getRoles().stream()
                .map(com.example.HospitalBE.role.entity.Role::getRoleName)
                .collect(Collectors.toList());
        String newAccessToken = jwtUtil.generateToken(user.getUserId(), user.getEmail(), roles);
        
        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .roles(roles)
                .build();
    }

    @Transactional
    public void setPassword(SetPasswordRequest request,String email) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH); // or BAD_REQUEST
        }

        User user = authRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        authRepository.save(user);

    }

    @Transactional
    public void resendSetPassword(com.example.HospitalBE.auth.dto.ResendSetPasswordRequest request) {
        User user = authRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        if (user.getStatus() != UserStatus.INACTIVE) {
            throw new AppException(ErrorCode.USER_IS_INACTIVE); // or BAD_REQUEST
        }
        // Generate new token
        String token = java.util.UUID.randomUUID().toString();
        redisTemplate.opsForValue().set(
                "SETUP_TOKEN:" + token,
                user.getEmail(),
                30,
                TimeUnit.MINUTES
        );
        String randomPassword = java.util.UUID.randomUUID().toString().substring(0, 10);
        user.setPassword(passwordEncoder.encode(randomPassword));
        authRepository.save(user);

        try {
            emailService.sendSetupPasswordEmail(user.getEmail(), randomPassword, token);
        } catch (Exception e) {
            // log error
        }
    }


    @Transactional
    public void resendOTP(ResendOtpRequest request) throws MessagingException {
        User user = authRepository.findByEmail(request.email())
                .orElseThrow(() ->
                        new AppException(ErrorCode.USER_NOT_FOUND)
                );
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_IS_INACTIVE);
        }
        issueOtp(user.getEmail(), "LOGIN");
    }

    @Transactional
    public void logout(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new AppException(ErrorCode.TOKEN_INVALID);
        }
        String accessToken = authHeader.substring(7);
        String username;
        try {
            username = jwtUtil.extractUsername(accessToken);
        } catch (Exception e) {
            throw new AppException(ErrorCode.TOKEN_INVALID);
        }
        redisTemplate.delete(REFRESH_TOKEN_PREFIX + username);
    }

    public void resendOTPForForgot(ResendOtpRequest request) throws MessagingException {
        User user = authRepository.findByEmail(request.email())
                .orElseThrow(() ->
                        new AppException(ErrorCode.USER_NOT_FOUND)
                );
        issueOtp(user.getEmail(), "FORGOT_PASSWORD");
    }

    @Transactional
    public void verifyForgotOTP(OtpCheckRequest request){
        String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + request.getEmail());
        if (savedOtp == null || !savedOtp.equals(request.getOtp())) {
            throw new AppException(ErrorCode.OTP_IS_WRONGOREXPIRED);
        }
        redisTemplate.delete(OTP_PREFIX + request.getEmail());
        User user = authRepository.findByEmail(request.getEmail()).orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        user.setStatus(UserStatus.FORGOT_PASS);
    }

    @Transactional
    public void updatePasswordForForgot(ForgotPassRequest request){
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH); // or BAD_REQUEST
        }
        User user = authRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new AppException(ErrorCode.USER_NOT_FOUND)
                );
        if (user.getStatus() != UserStatus.FORGOT_PASS) {
            throw new AppException(ErrorCode.USER_IS_NOT_FORGOT);
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setStatus(UserStatus.ACTIVE);
        authRepository.save(user);
    }
}

