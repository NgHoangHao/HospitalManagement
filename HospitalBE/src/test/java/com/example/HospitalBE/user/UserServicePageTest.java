package com.example.HospitalBE.user;

import com.example.HospitalBE.cashier.entity.Cashier;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.user.dto.response.UserListItemResponse;
import com.example.HospitalBE.user.dto.response.UserSummaryResponse;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.user.mapper.UserMapper;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.user.service.UserService;
import com.example.HospitalBE.utils.FileStorageService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserService paging and summary")
class UserServicePageTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserMapper userMapper;
    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private UserService userService;

    @Test
    @DisplayName("getUsersPage returns empty response when no users match")
    @SuppressWarnings("unchecked")
    void emptyPage() {
        PageRequest req = PageRequest.builder().page(1).size(12).search("missing").build();
        when(userRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(Page.empty());

        PageResponse<UserListItemResponse> response = userService.getUsersPage(req);

        assertThat(response.getData()).isEmpty();
        assertThat(response.getTotalElements()).isZero();
    }

    @Test
    @DisplayName("getUsersPage preserves page order and maps role-specific metadata for all 5 roles")
    @SuppressWarnings("unchecked")
    void mapsAllRolesInOrder() {
        Department cardiology = Department.builder().departmentName("Cardiology").build();

        UUID docId = UUID.randomUUID();
        User doctorUser = User.builder()
                .userId(docId)
                .fullName("Dr. Tran Gia Nam")
                .email("doctor.cardio01@hospital.com")
                .phone("0901000001")
                .gender(Gender.MALE)
                .status(UserStatus.ACTIVE)
                .roles(List.of(Role.builder().roleName("DOCTOR").build()))
                .createdAt(LocalDateTime.now())
                .build();
        doctorUser.setDoctor(Doctor.builder()
                .userId(docId)
                .user(doctorUser)
                .specialty("Interventional Cardiology")
                .licenseNumber("LIC-CARD-001")
                .experienceYears(8)
                .monthlyTargetHours(160)
                .department(cardiology)
                .build());

        UUID patientId = UUID.randomUUID();
        User patientUser = User.builder()
                .userId(patientId)
                .fullName("Nguyen Thi Hoa")
                .email("patient01@hospital.com")
                .status(UserStatus.ACTIVE)
                .roles(List.of(Role.builder().roleName("PATIENT").build()))
                .createdAt(LocalDateTime.now().minusDays(1))
                .build();
        patientUser.setPatient(Patient.builder()
                .userId(patientId)
                .user(patientUser)
                .citizenId("079090000001")
                .build());

        UUID dmId = UUID.randomUUID();
        User dmUser = User.builder()
                .userId(dmId)
                .fullName("Manager Cardio")
                .email("manager.cardio@hospital.com")
                .status(UserStatus.ACTIVE)
                .roles(List.of(Role.builder().roleName("DEPARTMENT_MANAGER").build()))
                .createdAt(LocalDateTime.now().minusDays(2))
                .build();
        dmUser.setDepartmentManager(DepartmentManager.builder()
                .userId(dmId)
                .user(dmUser)
                .employeeCode("DM-001")
                .department(cardiology)
                .build());

        UUID cashierId = UUID.randomUUID();
        User cashierUser = User.builder()
                .userId(cashierId)
                .fullName("Cashier One")
                .email("cashier01@hospital.com")
                .status(UserStatus.INACTIVE)
                .roles(List.of(Role.builder().roleName("CASHIER").build()))
                .createdAt(LocalDateTime.now().minusDays(3))
                .build();
        cashierUser.setCashier(Cashier.builder()
                .userId(cashierId)
                .user(cashierUser)
                .employeeCode("CS-001")
                .build());

        UUID adminId = UUID.randomUUID();
        User adminUser = User.builder()
                .userId(adminId)
                .fullName("System Admin")
                .email("admin@hospital.com")
                .status(UserStatus.ACTIVE)
                .roles(List.of(Role.builder().roleName("ADMIN").build()))
                .createdAt(LocalDateTime.now().minusDays(4))
                .build();

        List<User> ordered = List.of(doctorUser, patientUser, dmUser, cashierUser, adminUser);
        Page<User> page = new PageImpl<>(ordered);
        when(userRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(page);
        // Return in reversed order from detail fetch to prove page order is preserved
        when(userRepository.findAllByUserIdInWithDetails(any()))
                .thenReturn(List.of(adminUser, cashierUser, dmUser, patientUser, doctorUser));

        PageResponse<UserListItemResponse> result = userService.getUsersPage(
                PageRequest.builder().page(1).size(10).filter(Map.of("role", "ALL")).build());

        assertThat(result.getData()).hasSize(5);
        assertThat(result.getData().get(0).getPrimaryRole()).isEqualTo("DOCTOR");
        assertThat(result.getData().get(0).getDepartmentName()).isEqualTo("Cardiology");
        assertThat(result.getData().get(0).getLicenseNumber()).isEqualTo("LIC-CARD-001");
        assertThat(result.getData().get(1).getPrimaryRole()).isEqualTo("PATIENT");
        assertThat(result.getData().get(1).getCitizenId()).isEqualTo("079090000001");
        assertThat(result.getData().get(2).getPrimaryRole()).isEqualTo("DEPARTMENT_MANAGER");
        assertThat(result.getData().get(2).getEmployeeCode()).isEqualTo("DM-001");
        assertThat(result.getData().get(2).getDepartmentName()).isEqualTo("Cardiology");
        assertThat(result.getData().get(3).getPrimaryRole()).isEqualTo("CASHIER");
        assertThat(result.getData().get(3).getEmployeeCode()).isEqualTo("CS-001");
        assertThat(result.getData().get(4).getPrimaryRole()).isEqualTo("ADMIN");
        verify(userRepository).findAllByUserIdInWithDetails(List.of(docId, patientId, dmId, cashierId, adminId));
    }

    @Test
    @DisplayName("getUserSummary aggregates total, active, inactive, and role counts")
    void summaryAggregatesCounts() {
        when(userRepository.count()).thenReturn(301L);
        when(userRepository.countByStatus(UserStatus.ACTIVE)).thenReturn(295L);
        when(userRepository.countUsersByRole()).thenReturn(List.of(
                new Object[]{"DOCTOR", 240L},
                new Object[]{"PATIENT", 50L},
                new Object[]{"DEPARTMENT_MANAGER", 8L},
                new Object[]{"CASHIER", 2L},
                new Object[]{"ADMIN", 1L}
        ));

        UserSummaryResponse summary = userService.getUserSummary();

        assertThat(summary.getTotal()).isEqualTo(301L);
        assertThat(summary.getActive()).isEqualTo(295L);
        assertThat(summary.getInactive()).isEqualTo(6L);
        assertThat(summary.getByRole())
                .containsEntry("DOCTOR", 240L)
                .containsEntry("PATIENT", 50L)
                .containsEntry("DEPARTMENT_MANAGER", 8L)
                .containsEntry("CASHIER", 2L)
                .containsEntry("ADMIN", 1L);
    }
}
