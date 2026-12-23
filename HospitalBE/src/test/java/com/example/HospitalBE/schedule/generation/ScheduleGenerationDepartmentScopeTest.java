package com.example.HospitalBE.schedule.generation;

import com.example.HospitalBE.common.exception.GlobalExceptionHandler;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.department_manager.repository.DepartmentManagerRepository;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.schedule.generation.controller.ScheduleAssignmentController;
import com.example.HospitalBE.schedule.generation.controller.ScheduleGenerationController;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.entity.ScheduleGeneration;
import com.example.HospitalBE.schedule.generation.entity.ScheduleSummary;
import com.example.HospitalBE.schedule.generation.entity.ScheduleViolation;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleAssignmentMapperImpl;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleGenerationMapperImpl;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleGenerationRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleSummaryRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleViolationRepository;
import com.example.HospitalBE.schedule.generation.service.implement.ScheduleDoctorServiceImpl;
import com.example.HospitalBE.schedule.generation.service.implement.ScheduleGenerationServiceImpl;
import com.example.HospitalBE.schedule.solver.service.implement.OrToolsScheduleSolver;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.enums.ShiftType;
import com.example.HospitalBE.shift.repository.ShiftRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.UserStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.SimpleTransactionStatus;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ScheduleGenerationController.class, ScheduleAssignmentController.class})
@Import({
        ScheduleGenerationDepartmentScopeTest.SliceSecurityConfig.class,
        GlobalExceptionHandler.class,
        CurrentDepartmentManagerService.class,
        ScheduleGenerationServiceImpl.class,
        ScheduleDoctorServiceImpl.class,
        ScheduleGenerationMapperImpl.class,
        ScheduleAssignmentMapperImpl.class,
        OrToolsScheduleSolver.class
})
@DisplayName("Department-scoped schedule generation & assignment")
class ScheduleGenerationDepartmentScopeTest {

    @Autowired private MockMvc mockMvc;

    @MockitoBean private DepartmentManagerRepository departmentManagerRepository;
    @MockitoBean private DepartmentRepository departmentRepository;
    @MockitoBean private DoctorRepository doctorRepository;
    @MockitoBean private RoomRepository roomRepository;
    @MockitoBean private ShiftRepository shiftRepository;
    @MockitoBean private ScheduleGenerationRepository generationRepository;
    @MockitoBean private ScheduleAssigmentRepository scheduleRepository;
    @MockitoBean private ScheduleSummaryRepository summaryRepository;
    @MockitoBean private ScheduleViolationRepository violationRepository;
    @MockitoBean private PlatformTransactionManager transactionManager;

    private static final String CARDIO_MANAGER_EMAIL = "manager.cardio@hospital.com";
    private static final String PEDIA_MANAGER_EMAIL = "manager.pedia@hospital.com";
    private static final String UNASSIGNED_MANAGER_EMAIL = "manager.none@hospital.com";

    private Department deptCardio;
    private Department deptPedia;
    private Doctor doctorCardio;
    private Doctor doctorPedia;
    private Room roomCardio;
    private Room roomPedia;
    private Shift morningShift;

    private Map<UUID, ScheduleGeneration> savedGenerations;
    private List<ScheduleAssignment> savedAssignments;
    private List<ScheduleSummary> savedSummaries;
    private List<ScheduleViolation> savedViolations;

    @TestConfiguration
    @EnableMethodSecurity
    static class SliceSecurityConfig {
        @Bean
        SecurityFilterChain testFilterChain(HttpSecurity http) throws Exception {
            return http
                    .csrf(csrf -> csrf.disable())
                    .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                    .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
                    .build();
        }

        @Bean
        JwtDecoder testJwtDecoder() {
            SecretKey key = new SecretKeySpec(
                    "test-secret-key-test-secret-key-32".getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256");
            return NimbusJwtDecoder.withSecretKey(key)
                    .macAlgorithm(MacAlgorithm.HS256)
                    .build();
        }
    }

    private static RequestPostProcessor asManager(String email) {
        return jwt()
                .jwt(b -> b.subject(email))
                .authorities(new SimpleGrantedAuthority("ROLE_DEPARTMENT_MANAGER"));
    }

    @BeforeEach
    void setUp() {
        savedGenerations = new LinkedHashMap<>();
        savedAssignments = new ArrayList<>();
        savedSummaries = new ArrayList<>();
        savedViolations = new ArrayList<>();

        when(transactionManager.getTransaction(any())).thenReturn(new SimpleTransactionStatus());

        deptCardio = Department.builder()
                .departmentId(UUID.randomUUID())
                .departmentName("Cardiology")
                .status(DepartmentStatus.ACTIVE)
                .build();
        deptPedia = Department.builder()
                .departmentId(UUID.randomUUID())
                .departmentName("Pediatrics")
                .status(DepartmentStatus.ACTIVE)
                .build();

        when(departmentRepository.findById(deptCardio.getDepartmentId())).thenReturn(Optional.of(deptCardio));
        when(departmentRepository.findById(deptPedia.getDepartmentId())).thenReturn(Optional.of(deptPedia));
        when(departmentRepository.existsById(deptCardio.getDepartmentId())).thenReturn(true);
        when(departmentRepository.existsById(deptPedia.getDepartmentId())).thenReturn(true);

        User cardioManagerUser = User.builder()
                .userId(UUID.randomUUID())
                .email(CARDIO_MANAGER_EMAIL)
                .status(UserStatus.ACTIVE)
                .build();
        DepartmentManager cardioManager = DepartmentManager.builder()
                .userId(cardioManagerUser.getUserId())
                .user(cardioManagerUser)
                .department(deptCardio)
                .build();

        User pediaManagerUser = User.builder()
                .userId(UUID.randomUUID())
                .email(PEDIA_MANAGER_EMAIL)
                .status(UserStatus.ACTIVE)
                .build();
        DepartmentManager pediaManager = DepartmentManager.builder()
                .userId(pediaManagerUser.getUserId())
                .user(pediaManagerUser)
                .department(deptPedia)
                .build();

        when(departmentManagerRepository.findByUser_Email(CARDIO_MANAGER_EMAIL))
                .thenReturn(Optional.of(cardioManager));
        when(departmentManagerRepository.findByUser_Email(PEDIA_MANAGER_EMAIL))
                .thenReturn(Optional.of(pediaManager));
        when(departmentManagerRepository.findByUser_Email(UNASSIGNED_MANAGER_EMAIL))
                .thenReturn(Optional.empty());

        User cardioDocUser = User.builder()
                .userId(UUID.randomUUID())
                .fullName("Dr. Cardio")
                .email("doc.cardio@hospital.com")
                .status(UserStatus.ACTIVE)
                .build();
        doctorCardio = Doctor.builder()
                .userId(cardioDocUser.getUserId())
                .user(cardioDocUser)
                .department(deptCardio)
                .monthlyTargetHours(16)
                .build();

        User pediaDocUser = User.builder()
                .userId(UUID.randomUUID())
                .fullName("Dr. Pedia")
                .email("doc.pedia@hospital.com")
                .status(UserStatus.ACTIVE)
                .build();
        doctorPedia = Doctor.builder()
                .userId(pediaDocUser.getUserId())
                .user(pediaDocUser)
                .department(deptPedia)
                .monthlyTargetHours(16)
                .build();

        List<Doctor> allDoctors = List.of(doctorCardio, doctorPedia);
        when(doctorRepository.findByUser_Status(UserStatus.ACTIVE))
                .thenReturn(allDoctors);
        when(doctorRepository.findByUserStatusAndDepartmentId(any(UserStatus.class), any(UUID.class)))
                .thenAnswer(inv -> {
                    UserStatus st = inv.getArgument(0);
                    UUID deptId = inv.getArgument(1);
                    return allDoctors.stream()
                            .filter(d -> d.getUser().getStatus() == st
                                    && d.getDepartment() != null
                                    && deptId.equals(d.getDepartment().getDepartmentId()))
                            .toList();
                });
        when(doctorRepository.findById(doctorCardio.getUserId())).thenReturn(Optional.of(doctorCardio));
        when(doctorRepository.findById(doctorPedia.getUserId())).thenReturn(Optional.of(doctorPedia));

        roomCardio = Room.builder()
                .roomId(UUID.randomUUID())
                .roomNumber("C-101")
                .roomName("Cardiology Room 101")
                .department(deptCardio)
                .capacity(1)
                .status(RoomStatus.ACTIVE)
                .build();
        roomPedia = Room.builder()
                .roomId(UUID.randomUUID())
                .roomNumber("P-201")
                .roomName("Pediatrics Room 201")
                .department(deptPedia)
                .capacity(1)
                .status(RoomStatus.ACTIVE)
                .build();

        List<Room> allRooms = List.of(roomCardio, roomPedia);
        when(roomRepository.findByStatusAndDepartmentNotNull(RoomStatus.ACTIVE))
                .thenReturn(allRooms);
        when(roomRepository.findByStatusAndDepartment_DepartmentId(any(RoomStatus.class), any(UUID.class)))
                .thenAnswer(inv -> {
                    RoomStatus st = inv.getArgument(0);
                    UUID deptId = inv.getArgument(1);
                    return allRooms.stream()
                            .filter(r -> r.getStatus() == st
                                    && r.getDepartment() != null
                                    && deptId.equals(r.getDepartment().getDepartmentId()))
                            .toList();
                });
        when(roomRepository.findById(roomCardio.getRoomId())).thenReturn(Optional.of(roomCardio));
        when(roomRepository.findById(roomPedia.getRoomId())).thenReturn(Optional.of(roomPedia));

        morningShift = Shift.builder()
                .shiftId(UUID.randomUUID())
                .shiftCode("SHIFT_MORNING")
                .shiftName("Morning Shift")
                .startTime(LocalTime.of(7, 30))
                .endTime(LocalTime.of(11, 30))
                .durationMinutes(240)
                .type(ShiftType.MORNING)
                .overnight(false)
                .active(true)
                .build();
        Shift afternoonShift = Shift.builder()
                .shiftId(UUID.randomUUID())
                .shiftCode("SHIFT_AFTERNOON")
                .shiftName("Afternoon Shift")
                .startTime(LocalTime.of(13, 0))
                .endTime(LocalTime.of(17, 0))
                .durationMinutes(240)
                .type(ShiftType.AFTERNOON)
                .overnight(false)
                .active(true)
                .build();
        Shift nightShift = Shift.builder()
                .shiftId(UUID.randomUUID())
                .shiftCode("SHIFT_NIGHT")
                .shiftName("Evening On-Call Shift")
                .startTime(LocalTime.of(18, 0))
                .endTime(LocalTime.of(22, 0))
                .durationMinutes(240)
                .type(ShiftType.NIGHT)
                .overnight(false)
                .active(true)
                .build();
        List<Shift> allShifts = List.of(morningShift, afternoonShift, nightShift);
        when(shiftRepository.findByActiveTrueOrderByStartTimeAsc()).thenReturn(allShifts);
        when(shiftRepository.findByActiveTrueAndTypeInOrderByStartTimeAsc(any())).thenAnswer(inv -> {
            java.util.Collection<ShiftType> types = inv.getArgument(0);
            return allShifts.stream()
                    .filter(s -> Boolean.TRUE.equals(s.getActive()) && types.contains(s.getType()))
                    .toList();
        });
        when(shiftRepository.findById(morningShift.getShiftId())).thenReturn(Optional.of(morningShift));
        when(shiftRepository.findById(afternoonShift.getShiftId())).thenReturn(Optional.of(afternoonShift));
        when(shiftRepository.findById(nightShift.getShiftId())).thenReturn(Optional.of(nightShift));

        // Wire in-memory persistence behavior for ScheduleGenerationRepository
        when(generationRepository.saveAndFlush(any(ScheduleGeneration.class))).thenAnswer(inv -> {
            ScheduleGeneration gen = inv.getArgument(0);
            if (gen.getId() == null) {
                gen.setId(UUID.randomUUID());
            }
            savedGenerations.put(gen.getId(), gen);
            return gen;
        });
        when(generationRepository.save(any(ScheduleGeneration.class))).thenAnswer(inv -> {
            ScheduleGeneration gen = inv.getArgument(0);
            if (gen.getId() == null) {
                gen.setId(UUID.randomUUID());
            }
            savedGenerations.put(gen.getId(), gen);
            return gen;
        });
        when(generationRepository.findById(any(UUID.class))).thenAnswer(inv -> {
            UUID id = inv.getArgument(0);
            return Optional.ofNullable(savedGenerations.get(id));
        });
        when(generationRepository.existsByStatusAndYearAndMonth(any(GenerationStatus.class), any(Integer.class), any(Integer.class)))
                .thenAnswer(inv -> {
                    GenerationStatus st = inv.getArgument(0);
                    Integer y = inv.getArgument(1);
                    Integer m = inv.getArgument(2);
                    return savedGenerations.values().stream()
                            .anyMatch(g -> g.getStatus() == st && y.equals(g.getYear()) && m.equals(g.getMonth()));
                });
        when(generationRepository.existsByDepartment_DepartmentIdAndYearAndMonthAndStatusIn(
                any(UUID.class), any(Integer.class), any(Integer.class), any()))
                .thenAnswer(inv -> {
                    UUID deptId = inv.getArgument(0);
                    Integer y = inv.getArgument(1);
                    Integer m = inv.getArgument(2);
                    java.util.Collection<GenerationStatus> statuses = inv.getArgument(3);
                    return savedGenerations.values().stream()
                            .anyMatch(g -> g.getDepartment() != null
                                    && deptId.equals(g.getDepartment().getDepartmentId())
                                    && y.equals(g.getYear())
                                    && m.equals(g.getMonth())
                                    && statuses.contains(g.getStatus()));
                });
        when(generationRepository.findByDepartmentIdWithDepartmentOrderByStartedAtDesc(any(UUID.class)))
                .thenAnswer(inv -> {
                    UUID deptId = inv.getArgument(0);
                    return savedGenerations.values().stream()
                            .filter(g -> g.getDepartment() != null
                                    && deptId.equals(g.getDepartment().getDepartmentId()))
                            .toList();
                });
        when(generationRepository.findAllWithDepartmentOrderByStartedAtDesc())
                .thenAnswer(inv -> new ArrayList<>(savedGenerations.values()));

        // Wire in-memory persistence behavior for ScheduleAssigmentRepository, Summary, Violation
        when(scheduleRepository.findByWorkDateBetween(any(), any())).thenAnswer(inv -> new ArrayList<>(savedAssignments));
        when(scheduleRepository.findActiveHospitalDutyBetween(any(), any(), any())).thenAnswer(inv -> {
            UUID deptId = inv.getArgument(0);
            java.time.LocalDate start = inv.getArgument(1);
            java.time.LocalDate end = inv.getArgument(2);
            return savedAssignments.stream()
                    .filter(a -> a.getStatus() != com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.CANCELLED)
                    .filter(a -> a.getRoom() == null
                            || a.getAssignmentType() == com.example.HospitalBE.schedule.generation.enums.AssignmentType.HOSPITAL_DUTY)
                    .filter(a -> deptId == null
                            || (a.getDepartment() != null && deptId.equals(a.getDepartment().getDepartmentId())))
                    .filter(a -> a.getWorkDate() != null
                            && !a.getWorkDate().isBefore(start)
                            && !a.getWorkDate().isAfter(end))
                    .toList();
        });
        when(scheduleRepository.findActiveByDepartmentOrDoctorsAndWorkDateBetween(any(UUID.class), any(), any(), any()))
                .thenAnswer(inv -> {
                    UUID deptId = inv.getArgument(0);
                    java.util.Collection<UUID> docIds = inv.getArgument(1);
                    return savedAssignments.stream()
                            .filter(a -> (a.getDepartment() != null && deptId.equals(a.getDepartment().getDepartmentId()))
                                    || (a.getDoctor() != null && docIds.contains(a.getDoctor().getUserId())))
                            .toList();
                });
        when(scheduleRepository.saveAll(anyList())).thenAnswer(inv -> {
            List<ScheduleAssignment> list = inv.getArgument(0);
            for (ScheduleAssignment item : list) {
                if (item.getId() == null) {
                    item.setId(UUID.randomUUID());
                }
            }
            savedAssignments.addAll(list);
            return list;
        });
        when(scheduleRepository.saveAndFlush(any(ScheduleAssignment.class))).thenAnswer(inv -> {
            ScheduleAssignment item = inv.getArgument(0);
            if (item.getId() == null) {
                item.setId(UUID.randomUUID());
            }
            savedAssignments.add(item);
            return item;
        });
        when(scheduleRepository.findByGenerationId(any(UUID.class))).thenAnswer(inv -> {
            UUID genId = inv.getArgument(0);
            return savedAssignments.stream()
                    .filter(a -> a.getGeneration() != null && genId.equals(a.getGeneration().getId()))
                    .toList();
        });
        when(scheduleRepository.findByGenerationIdWithDetails(any(UUID.class))).thenAnswer(inv -> {
            UUID genId = inv.getArgument(0);
            return savedAssignments.stream()
                    .filter(a -> a.getGeneration() != null && genId.equals(a.getGeneration().getId()))
                    .toList();
        });
        doAnswer(inv -> {
            UUID genId = inv.getArgument(0);
            savedAssignments.removeIf(a -> a.getGeneration() != null && genId.equals(a.getGeneration().getId()));
            return null;
        }).when(scheduleRepository).deleteByGeneration_Id(any(UUID.class));

        when(summaryRepository.saveAll(anyList())).thenAnswer(inv -> {
            List<ScheduleSummary> list = inv.getArgument(0);
            for (ScheduleSummary item : list) {
                if (item.getId() == null) {
                    item.setId(UUID.randomUUID());
                }
            }
            savedSummaries.addAll(list);
            return list;
        });
        when(summaryRepository.findByGenerationIdWithDoctor(any(UUID.class))).thenAnswer(inv -> {
            UUID genId = inv.getArgument(0);
            return savedSummaries.stream()
                    .filter(s -> s.getGeneration() != null && genId.equals(s.getGeneration().getId()))
                    .toList();
        });
        when(violationRepository.saveAll(anyList())).thenAnswer(inv -> {
            List<ScheduleViolation> list = inv.getArgument(0);
            for (ScheduleViolation item : list) {
                if (item.getId() == null) {
                    item.setId(UUID.randomUUID());
                }
            }
            savedViolations.addAll(list);
            return list;
        });
        when(violationRepository.findByGenerationIdWithDoctor(any(UUID.class))).thenAnswer(inv -> {
            UUID genId = inv.getArgument(0);
            return savedViolations.stream()
                    .filter(v -> v.getGeneration() != null && genId.equals(v.getGeneration().getId()))
                    .toList();
        });
    }

    @Test
    @DisplayName("Cardiology manager generates schedules ONLY for Cardiology doctors and not Pediatrics")
    void departmentManagerGeneratesScheduleOnlyForOwnDepartment() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.data.totalDoctors").value(1));

        assertFalse(savedAssignments.isEmpty(), "Should generate assignments for Cardiology doctor");
        assertTrue(savedAssignments.stream()
                        .allMatch(a -> doctorCardio.getUserId().equals(a.getDoctor().getUserId())
                                && deptCardio.getDepartmentId().equals(a.getDepartment().getDepartmentId())),
                "All generated assignments must belong solely to Cardiology");
        assertEquals(1, savedSummaries.size(), "Summary must be created only for Cardiology doctor");
        assertEquals(doctorCardio.getUserId(), savedSummaries.get(0).getDoctor().getUserId());
    }

    @Test
    @DisplayName("Cardiology manager can generate schedule for same month after Pediatrics already generated")
    void secondDepartmentManagerCanGenerateScheduleForSameMonth() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(PEDIA_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.data.totalDoctors").value(1));

        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.data.totalDoctors").value(1));

        // Same department trying again for the same month without cancelling must be rejected
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Cardiology manager cannot publish or cancel Pediatrics schedule generation")
    void departmentManagerCannotPublishOrCancelAnotherDepartmentGeneration() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(PEDIA_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201));

        UUID pediaGenId = savedGenerations.keySet().iterator().next();

        mockMvc.perform(post("/api/v1/schedule-generation/{id}/publish", pediaGenId)
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/schedule-generation/{id}/cancel", pediaGenId)
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Department manager with no assigned department is rejected with 403")
    void departmentManagerWithoutDepartmentCannotGenerateSchedule() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(UNASSIGNED_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Cardiology manager cannot manually create schedule assignment for Pediatrics doctor")
    void departmentManagerCannotCreateManualScheduleForOtherDepartmentDoctor() throws Exception {
        String body = """
                {
                  "doctorId": "%s",
                  "shiftId": "%s",
                  "roomId": "%s",
                  "workDate": "2026-12-07"
                }
                """.formatted(doctorPedia.getUserId(), morningShift.getShiftId(), roomPedia.getRoomId());

        mockMvc.perform(post("/api/v1/schedule-assignment")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Department manager lists only own department generations and can regenerate after cancel")
    void departmentManagerListsOwnGenerationsAndCanRegenerateAfterCancel() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(PEDIA_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.departmentId").value(deptPedia.getDepartmentId().toString()))
                .andExpect(jsonPath("$.data.departmentName").value("Pediatrics"));

        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.departmentId").value(deptCardio.getDepartmentId().toString()))
                .andExpect(jsonPath("$.data.departmentName").value("Cardiology"));

        mockMvc.perform(get("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].departmentId").value(deptCardio.getDepartmentId().toString()));

        UUID cardioGenId = savedGenerations.values().stream()
                .filter(g -> deptCardio.getDepartmentId().equals(g.getDepartment().getDepartmentId()))
                .findFirst()
                .orElseThrow()
                .getId();

        mockMvc.perform(patch("/api/v1/schedule-generation/{id}/cancel", cardioGenId)
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isOk());

        // Regenerating after cancel must succeed for Cardiology
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.data.totalDoctors").value(1));
    }

    @Test
    @DisplayName("Cardiology manager gets own generation detail including summaries, violations, and shifts")
    void departmentManagerGetsOwnGenerationDetailWithSummariesViolationsAndAssignments() throws Exception {
        // Set impossibly high target (2000h >> 31 days * 8h = 248h max with MORNING+AFTERNOON)
        // so a TARGET_SHORTAGE violation is guaranteed regardless of shift availability
        doctorCardio.setMonthlyTargetHours(2000);
        doctorCardio.setSpecialty("Interventional Cardiology");

        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201));

        ScheduleGeneration cardioGen = savedGenerations.values().iterator().next();
        // Also add a system-level violation with doctor = null to test null-doctor mapping safety
        savedViolations.add(ScheduleViolation.builder()
                .id(UUID.randomUUID())
                .generation(cardioGen)
                .doctor(null)
                .type(com.example.HospitalBE.schedule.generation.enums.ViolationType.ROOM_CAPACITY_EXCEEDED)
                .message("One room unavailable")
                .minutes(0)
                .build());

        mockMvc.perform(get("/api/v1/schedule-generation/{id}", cardioGen.getId())
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.generation.id").value(cardioGen.getId().toString()))
                .andExpect(jsonPath("$.data.generation.departmentName").value("Cardiology"))
                .andExpect(jsonPath("$.data.summaries.length()").value(1))
                .andExpect(jsonPath("$.data.summaries[0].doctorName").value("Dr. Cardio"))
                .andExpect(jsonPath("$.data.summaries[0].specialty").value("Interventional Cardiology"))
                .andExpect(jsonPath("$.data.summaries[0].targetFulfilled").value(false))
                .andExpect(jsonPath("$.data.violations.length()").value(2))
                .andExpect(jsonPath("$.data.assignments.length()").isNotEmpty());
    }

    @Test
    @DisplayName("Cardiology manager gets 403 on Pediatrics generation detail and 404 on unknown id")
    void departmentManagerCannotGetAnotherDepartmentGenerationDetailAndUnknownReturns404() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(PEDIA_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk());

        UUID pediaGenId = savedGenerations.keySet().iterator().next();

        mockMvc.perform(get("/api/v1/schedule-generation/{id}", pediaGenId)
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/schedule-generation/{id}", UUID.randomUUID())
                        .with(asManager(CARDIO_MANAGER_EMAIL)))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Generated shifts use only MORNING (07:30-11:30) and AFTERNOON (13:00-17:00), never NIGHT")
    void scheduleGenerationExcludesNightAndEveningShifts() throws Exception {
        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201));

        assertFalse(savedAssignments.isEmpty());
        assertTrue(savedAssignments.stream().allMatch(a ->
                a.getShift().getType() == ShiftType.MORNING || a.getShift().getType() == ShiftType.AFTERNOON),
                "Only MORNING and AFTERNOON shifts should be scheduled for doctors");
        assertTrue(savedAssignments.stream().noneMatch(a -> a.getShift().getType() == ShiftType.NIGHT),
                "NIGHT/evening shifts must never be scheduled");
    }

    @Test
    @DisplayName("Single-shift room conflict does not strip doctor of their room for the entire month")
    void singleShiftRoomConflictPreservesRoomForOtherShifts() throws Exception {
        // Another doctor manually occupies Cardiology Room 101 on just ONE shift (2026-12-07 Morning)
        User guestUser = User.builder()
                .userId(UUID.randomUUID())
                .fullName("Dr. Guest")
                .email("doc.guest@hospital.com")
                .status(UserStatus.ACTIVE)
                .build();
        Doctor guestDoc = Doctor.builder()
                .userId(guestUser.getUserId())
                .user(guestUser)
                .department(deptCardio)
                .monthlyTargetHours(0)
                .build();

        savedAssignments.add(ScheduleAssignment.builder()
                .id(UUID.randomUUID())
                .doctor(guestDoc)
                .department(deptCardio)
                .shift(morningShift)
                .room(roomCardio)
                .workDate(java.time.LocalDate.of(2026, 12, 7))
                .workingMinutes(240)
                .overtime(false)
                .assignmentType(com.example.HospitalBE.schedule.generation.enums.AssignmentType.ROOM_ASSIGNED)
                .status(com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.PUBLISHED)
                .build());

        doctorCardio.setMonthlyTargetHours(80); // 20 shifts across the month

        mockMvc.perform(post("/api/v1/schedule-generation")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"year": 2026, "month": 12}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(201));

        List<ScheduleAssignment> cardioGenerated = savedAssignments.stream()
                .filter(a -> a.getGeneration() != null && doctorCardio.getUserId().equals(a.getDoctor().getUserId()))
                .toList();
        assertEquals(20, cardioGenerated.size());

        long roomAssignedCount = cardioGenerated.stream()
                .filter(a -> a.getRoom() != null && roomCardio.getRoomId().equals(a.getRoom().getRoomId()))
                .count();
        assertTrue(roomAssignedCount >= 19,
                "Doctor should keep Cardiology Room 101 for non-conflicting shifts instead of losing it all month, got " + roomAssignedCount);
    }

    @Test
    @DisplayName("Department manager fetches ONLY own department HOSPITAL_DUTY schedules")
    void departmentManagerFetchesOnlyOwnDepartmentHospitalDutySchedules() throws Exception {
        savedAssignments.add(ScheduleAssignment.builder()
                .id(UUID.randomUUID())
                .doctor(doctorCardio)
                .department(deptCardio)
                .shift(morningShift)
                .room(null)
                .workDate(java.time.LocalDate.of(2026, 12, 8))
                .workingMinutes(240)
                .overtime(false)
                .assignmentType(com.example.HospitalBE.schedule.generation.enums.AssignmentType.HOSPITAL_DUTY)
                .status(com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.PUBLISHED)
                .build());
        savedAssignments.add(ScheduleAssignment.builder()
                .id(UUID.randomUUID())
                .doctor(doctorPedia)
                .department(deptPedia)
                .shift(morningShift)
                .room(null)
                .workDate(java.time.LocalDate.of(2026, 12, 8))
                .workingMinutes(240)
                .overtime(false)
                .assignmentType(com.example.HospitalBE.schedule.generation.enums.AssignmentType.HOSPITAL_DUTY)
                .status(com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.PUBLISHED)
                .build());

        mockMvc.perform(get("/api/v1/schedule-assignment/hospital-duty")
                        .with(asManager(CARDIO_MANAGER_EMAIL))
                        .param("startDate", "2026-12-07")
                        .param("endDate", "2026-12-13"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].departmentName").value("Cardiology"))
                .andExpect(jsonPath("$.data[0].type").value("HOSPITAL_DUTY"));
    }
}
