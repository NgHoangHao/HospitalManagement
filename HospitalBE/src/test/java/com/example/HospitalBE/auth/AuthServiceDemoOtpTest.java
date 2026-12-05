package com.example.HospitalBE.auth;

import com.example.HospitalBE.auth.dto.LoginRequest;
import com.example.HospitalBE.auth.dto.ResendOtpRequest;
import com.example.HospitalBE.auth.repository.AuthRepository;
import com.example.HospitalBE.auth.service.AuthService;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.utils.EmailService;
import com.example.HospitalBE.utils.FirebaseTokenVerifier;
import com.example.HospitalBE.utils.JwtUtil;
import jakarta.mail.MessagingException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.matches;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceDemoOtpTest {

    @Mock private AuthRepository authRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private EmailService emailService;
    @Mock private StringRedisTemplate redisTemplate;
    @Mock private ValueOperations<String, String> valueOps;
    @Mock private JwtUtil jwtUtil;
    @Mock private FirebaseTokenVerifier firebaseTokenVerifier;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        lenient().when(redisTemplate.opsForValue()).thenReturn(valueOps);
        try {
            ReflectionTestUtils.setField(authService, "demoOtpEnabled", true);
            ReflectionTestUtils.setField(authService, "demoOtpDomain", "@hospital.com");
            ReflectionTestUtils.setField(authService, "demoOtpCode", "123456");
        } catch (IllegalArgumentException ignored) {
            // Fields do not exist yet in RED phase
        }
    }

    @Test
    void loginAndSendOtp_DemoHospitalEmailMixedCase_StoresFixedOtpAndSkipsEmail() throws MessagingException {
        User user = User.builder()
                .email("Admin@Hospital.com")
                .password("$2a$10$hash")
                .status(UserStatus.ACTIVE)
                .build();
        when(authRepository.findByEmail("Admin@Hospital.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Demo@123", "$2a$10$hash")).thenReturn(true);

        LoginRequest req = new LoginRequest();
        req.setEmail("Admin@Hospital.com");
        req.setPassword("Demo@123");

        authService.loginAndSendOtp(req);

        verify(valueOps).set("OTP:Admin@Hospital.com", "123456", 5L, TimeUnit.MINUTES);
        verifyNoInteractions(emailService);
    }

    @Test
    void loginAndSendOtp_ExternalEmail_SendsRandomOtpViaEmailService() throws MessagingException {
        User user = User.builder()
                .email("real.user@gmail.com")
                .password("$2a$10$hash")
                .status(UserStatus.ACTIVE)
                .build();
        when(authRepository.findByEmail("real.user@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Demo@123", "$2a$10$hash")).thenReturn(true);

        LoginRequest req = new LoginRequest();
        req.setEmail("real.user@gmail.com");
        req.setPassword("Demo@123");

        authService.loginAndSendOtp(req);

        verify(valueOps).set(eq("OTP:real.user@gmail.com"), matches("\\d{6}"), eq(5L), eq(TimeUnit.MINUTES));
        verify(emailService).sendOtpEmail(eq("real.user@gmail.com"), matches("\\d{6}"), eq("LOGIN"));
    }

    @Test
    void loginAndSendOtp_WhenDemoOtpDisabled_SendsEmailEvenForHospitalDomain() throws MessagingException {
        try {
            ReflectionTestUtils.setField(authService, "demoOtpEnabled", false);
        } catch (IllegalArgumentException ignored) {
        }
        User user = User.builder()
                .email("admin@hospital.com")
                .password("$2a$10$hash")
                .status(UserStatus.ACTIVE)
                .build();
        when(authRepository.findByEmail("admin@hospital.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Demo@123", "$2a$10$hash")).thenReturn(true);

        LoginRequest req = new LoginRequest();
        req.setEmail("admin@hospital.com");
        req.setPassword("Demo@123");

        authService.loginAndSendOtp(req);

        verify(emailService).sendOtpEmail(eq("admin@hospital.com"), matches("\\d{6}"), eq("LOGIN"));
    }

    @Test
    void resendOtpAndForgotOtp_DemoHospitalEmail_StoreFixedOtpAndSkipEmail() throws MessagingException {
        User user = User.builder()
                .email("doctor.cardio1@hospital.com")
                .password("$2a$10$hash")
                .status(UserStatus.ACTIVE)
                .build();
        when(authRepository.findByEmail("doctor.cardio1@hospital.com")).thenReturn(Optional.of(user));

        authService.resendOTP(new ResendOtpRequest("doctor.cardio1@hospital.com"));
        authService.resendOTPForForgot(new ResendOtpRequest("doctor.cardio1@hospital.com"));

        verify(valueOps, times(2)).set("OTP:doctor.cardio1@hospital.com", "123456", 5L, TimeUnit.MINUTES);
        verifyNoInteractions(emailService);
    }

    @Test
    void patientRegister_DelegatesOtpIssuanceToAuthService() throws MessagingException {
        com.example.HospitalBE.user.repository.UserRepository userRepo = mock(com.example.HospitalBE.user.repository.UserRepository.class);
        com.example.HospitalBE.patient.repository.PatientRepository patientRepo = mock(com.example.HospitalBE.patient.repository.PatientRepository.class);
        com.example.HospitalBE.role.repository.RoleRepository roleRepo = mock(com.example.HospitalBE.role.repository.RoleRepository.class);
        com.example.HospitalBE.patient.mapper.PatientMapper patientMapper = mock(com.example.HospitalBE.patient.mapper.PatientMapper.class);
        com.example.HospitalBE.utils.OcrService ocrService = mock(com.example.HospitalBE.utils.OcrService.class);
        com.example.HospitalBE.appointment.repository.AppointmentRepository apptRepo = mock(com.example.HospitalBE.appointment.repository.AppointmentRepository.class);

        com.example.HospitalBE.patient.service.PatientService patientService =
                new com.example.HospitalBE.patient.service.PatientService(
                        userRepo, patientRepo, roleRepo, passwordEncoder, emailService,
                        ocrService, redisTemplate, patientMapper, authService, apptRepo
                );

        com.example.HospitalBE.patient.dto.request.RegisterRequest req = new com.example.HospitalBE.patient.dto.request.RegisterRequest();
        req.setEmail("new.patient@hospital.com");
        req.setPhone("0901234567");
        req.setPassword("Demo@123");
        req.setConfirmPassword("Demo@123");

        when(userRepo.findByEmail("new.patient@hospital.com")).thenReturn(Optional.empty());
        when(userRepo.findByPhone("0901234567")).thenReturn(Optional.empty());
        when(roleRepo.findByRoleName("PATIENT")).thenReturn(Optional.of(
                com.example.HospitalBE.role.entity.Role.builder().roleName("PATIENT").build()
        ));
        User mappedUser = User.builder().email("new.patient@hospital.com").build();
        when(patientMapper.toUser(req)).thenReturn(mappedUser);
        when(passwordEncoder.encode("Demo@123")).thenReturn("$2a$10$hash");

        patientService.register(req);

        verify(valueOps).set("OTP:new.patient@hospital.com", "123456", 5L, TimeUnit.MINUTES);
        verifyNoInteractions(emailService);
    }
}
