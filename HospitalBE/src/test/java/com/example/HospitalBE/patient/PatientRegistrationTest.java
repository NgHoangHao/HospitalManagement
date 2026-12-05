package com.example.HospitalBE.patient;

import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.auth.service.AuthService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.patient.dto.request.PatientRegisterRequest;
import com.example.HospitalBE.patient.dto.request.RegisterRequest;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.mapper.PatientMapper;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.patient.service.PatientService;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.PatientStatus;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.EmailService;
import com.example.HospitalBE.utils.OcrService;
import jakarta.mail.MessagingException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("PatientService registration & duplicate guard")
class PatientRegistrationTest {

    @Mock private UserRepository userRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private EmailService emailService;
    @Mock private OcrService ocrService;
    @Mock private StringRedisTemplate redisTemplate;
    @Mock private PatientMapper patientMapper;
    @Mock private AuthService authService;
    @Mock private AppointmentRepository appointmentRepository;

    @InjectMocks private PatientService patientService;

    private RegisterRequest request;

    @BeforeEach
    void setUp() {
        request = new RegisterRequest();
        request.setEmail("newuser@hospital.com");
        request.setPhone("0397506126");
        request.setPassword("Demo@123");
        request.setConfirmPassword("Demo@123");

        when(passwordEncoder.encode("Demo@123")).thenReturn("encoded-pass");
        when(roleRepository.findByRoleName("PATIENT")).thenReturn(Optional.of(new Role()));
    }

    @Test
    void registerRejectsActiveDuplicateEmail() {
        User activeUser = User.builder()
                .userId(UUID.randomUUID())
                .email("newuser@hospital.com")
                .status(UserStatus.ACTIVE)
                .build();
        when(userRepository.findByEmail("newuser@hospital.com")).thenReturn(Optional.of(activeUser));

        AppException ex = assertThrows(AppException.class, () -> patientService.register(request));
        assertEquals(ErrorCode.EMAIL_ALREADY_EXISTED, ex.getErrorCode());
    }

    @Test
    void registerRejectsActiveDuplicatePhone() {
        User activePhoneOwner = User.builder()
                .userId(UUID.randomUUID())
                .email("other@hospital.com")
                .phone("0397506126")
                .status(UserStatus.ACTIVE)
                .build();
        when(userRepository.findByEmail("newuser@hospital.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("0397506126")).thenReturn(Optional.of(activePhoneOwner));

        AppException ex = assertThrows(AppException.class, () -> patientService.register(request));
        assertEquals(ErrorCode.PHONE_ALREADY_EXISTED, ex.getErrorCode());
    }

    @Test
    void registerResumesAbandonedUnverifiedSameEmail() throws MessagingException {
        UUID existingId = UUID.randomUUID();
        User abandoned = User.builder()
                .userId(existingId)
                .email("newuser@hospital.com")
                .phone("0397506126")
                .status(UserStatus.INACTIVE)
                .build();
        Patient unverifiedPatient = Patient.builder()
                .userId(existingId)
                .user(abandoned)
                .status(PatientStatus.UNVERIFIED)
                .build();
        abandoned.setPatient(unverifiedPatient);

        when(userRepository.findByEmail("newuser@hospital.com")).thenReturn(Optional.of(abandoned));
        when(userRepository.findByPhone("0397506126")).thenReturn(Optional.of(abandoned));

        patientService.register(request);

        assertEquals("encoded-pass", abandoned.getPassword());
        assertEquals("0397506126", abandoned.getPhone());
        verify(userRepository).save(abandoned);
        verify(authService).issueOtp("newuser@hospital.com", "REGISTER");
    }

    @Test
    void registerCleansUpAbandonedUnverifiedDuplicatePhone() throws MessagingException {
        UUID orphanId = UUID.randomUUID();
        User orphan = User.builder()
                .userId(orphanId)
                .email("abandoned@hospital.com")
                .phone("0397506126")
                .status(UserStatus.INACTIVE)
                .roles(new ArrayList<>())
                .build();
        orphan.setPatient(Patient.builder()
                .userId(orphanId)
                .user(orphan)
                .status(PatientStatus.UNVERIFIED)
                .build());

        User mappedNewUser = User.builder()
                .email("newuser@hospital.com")
                .phone("0397506126")
                .status(UserStatus.INACTIVE)
                .build();

        when(userRepository.findByEmail("newuser@hospital.com")).thenReturn(Optional.empty());
        when(userRepository.findByPhone("0397506126")).thenReturn(Optional.of(orphan));
        when(patientMapper.toUser(request)).thenReturn(mappedNewUser);

        patientService.register(request);

        verify(userRepository).delete(orphan);
        verify(userRepository).flush();
        verify(patientRepository).save(any(Patient.class));
        verify(authService).issueOtp("newuser@hospital.com", "REGISTER");
    }

    @Test
    void registerAfterVerifyRejectsDuplicateCitizenId() {
        UUID userId = UUID.randomUUID();
        UUID otherPatientId = UUID.randomUUID();
        User currentUser = User.builder().userId(userId).email("newuser@hospital.com").build();
        Patient otherPatient = Patient.builder().userId(otherPatientId).citizenId("001202018373").build();

        PatientRegisterRequest kycReq = new PatientRegisterRequest();
        kycReq.setEmail("newuser@hospital.com");
        kycReq.setCitizenId("001202018373");
        kycReq.setFullName("NGUYEN VAN A");
        kycReq.setAddress("Hanoi");
        kycReq.setGender(Gender.MALE);
        kycReq.setDateOfBirth(LocalDate.of(2000, 1, 1));

        when(userRepository.findByEmail("newuser@hospital.com")).thenReturn(Optional.of(currentUser));
        when(patientRepository.findByCitizenId("001202018373")).thenReturn(Optional.of(otherPatient));

        AppException ex = assertThrows(AppException.class, () -> patientService.registerAfterVerify(kycReq));
        assertEquals(ErrorCode.CITIZEN_ID_ALREADY_EXISTED, ex.getErrorCode());
    }
}
