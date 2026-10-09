package com.example.HospitalBE.auth.service;

import com.example.HospitalBE.auth.dto.AuthResponse;
import com.example.HospitalBE.auth.dto.LoginRequest;
import com.example.HospitalBE.auth.dto.OtpCheckRequest;
import com.example.HospitalBE.auth.dto.RefreshTokenRequest;
import com.example.HospitalBE.auth.dto.ResendOtpRequest;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.auth.repository.AuthRepository;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.utils.EmailService;
import com.example.HospitalBE.utils.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final StringRedisTemplate redisTemplate;
    private final JwtUtil jwtUtil;

    private static final String OTP_PREFIX = "OTP:";
    private static final String REFRESH_TOKEN_PREFIX = "RT:";
    private static final long OTP_EXPIRATION_MINUTES = 5;
    private static final long REFRESH_TOKEN_EXPIRATION_DAYS = 1;

    public void loginAndSendOtp(LoginRequest request) {
        User user = authRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(ErrorCode.PASSWORD_IS_WRONG);
        }
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_IS_INACTIVE);
        }
        String otp = String.format("%06d", new Random().nextInt(999999));
        redisTemplate.opsForValue().set(
                OTP_PREFIX + request.getEmail(),
                otp,
                OTP_EXPIRATION_MINUTES,
                TimeUnit.MINUTES
        );
        emailService.sendOtpEmail(user.getEmail(), otp);
    }

    public AuthResponse verifyOtp(OtpCheckRequest request) {
        String savedOtp = redisTemplate.opsForValue().get(OTP_PREFIX + request.getEmail());
        if (savedOtp == null || !savedOtp.equals(request.getOtp())) {
            throw new AppException(ErrorCode.OTP_IS_WRONGOREXPIRED);
        }
        redisTemplate.delete(OTP_PREFIX + request.getEmail());
        User user = authRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<String> roles = user.getRoles().stream()
                .map(com.example.HospitalBE.role.entity.Role::getRoleName)
                .collect(Collectors.toList());
        String accessToken = jwtUtil.generateToken(user.getEmail(), roles);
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
        String newAccessToken = jwtUtil.generateToken(user.getEmail(), roles);
        
        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .build();
    }

    public void setPassword(com.example.HospitalBE.auth.dto.SetPasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new AppException(ErrorCode.PASSWORD_NOT_MATCH); // or BAD_REQUEST
        }
        String email = redisTemplate.opsForValue().get("SETUP_TOKEN:" + request.getToken());
        if (email == null) {
            throw new AppException(ErrorCode.TOKEN_INVALID); // or custom token invalid
        }
        User user = authRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setStatus(UserStatus.ACTIVE);
        authRepository.save(user);
        
        redisTemplate.delete("SETUP_TOKEN:" + request.getToken());
    }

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

    public void resendOTP(ResendOtpRequest request) {
        User user = authRepository.findByEmail(request.email())
                .orElseThrow(() ->
                        new AppException(ErrorCode.USER_NOT_FOUND)
                );

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.USER_IS_INACTIVE);
        }

        String otp = String.format(
                "%06d",
                new Random().nextInt(1_000_000)
        );

        redisTemplate.opsForValue().set(
                OTP_PREFIX + user.getEmail(),
                otp,
                OTP_EXPIRATION_MINUTES,
                TimeUnit.MINUTES
        );

        emailService.sendOtpEmail(user.getEmail(), otp);
    }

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
}

