package com.example.HospitalBE.doctor;

import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.doctor.service.DoctorService;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.EmailService;
import com.example.HospitalBE.utils.ExcelHelper;
import com.example.HospitalBE.utils.FileStorageService;
import com.example.HospitalBE.doctor.mapper.DoctorMapper;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("DoctorService Excel import")
class DoctorServiceImportTest {

    @Mock private DoctorRepository doctorRepository;
    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private DoctorMapper doctorMapper;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private StringRedisTemplate redisTemplate;
    @Mock private ValueOperations<String, String> valueOperations;
    @Mock private EmailService emailService;
    @Mock private ScheduleAssigmentRepository scheduleRepository;

    @InjectMocks private DoctorService doctorService;

    private MockMultipartFile buildDoctorFile(boolean includeDepartmentColumn) throws Exception {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Doctors");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("fullName");

            Row row = sheet.createRow(1);
            row.createCell(0).setCellValue("Jane Doe");
            row.createCell(1).setCellValue("jane.doe@hospital.com");
            row.createCell(2).setCellValue("0911111111");
            row.createCell(3).setCellValue("1990-01-01");
            row.createCell(4).setCellValue("MALE");
            row.createCell(5).setCellValue("123 Main Street");
            row.createCell(6).setCellValue("Cardiology");
            row.createCell(7).setCellValue("LIC-IMPORT-1");
            row.createCell(8).setCellValue("5");
            row.createCell(9).setCellValue("100");
            if (includeDepartmentColumn) {
                row.createCell(10).setCellValue("Cardiology");
            }

            workbook.write(out);
            return new MockMultipartFile(
                    "file",
                    "doctors.xlsx",
                    ExcelHelper.TYPE,
                    out.toByteArray()
            );
        }
    }

    @Test
    @DisplayName("department manager import without departmentName uses scoped department")
    @SuppressWarnings("unchecked")
    void managerImportWithoutDepartmentColumnUsesScopeDepartment() throws Exception {
        UUID deptId = UUID.randomUUID();
        Department department = Department.builder()
                .departmentId(deptId)
                .departmentName("Cardiology")
                .build();
        Role doctorRole = Role.builder().roleId(UUID.randomUUID()).roleName("DOCTOR").build();

        when(departmentRepository.findById(deptId)).thenReturn(Optional.of(department));
        when(roleRepository.findByRoleName("DOCTOR")).thenReturn(Optional.of(doctorRole));
        when(redisTemplate.opsForValue()).thenReturn(valueOperations);

        List<String> errors = doctorService.importDoctorsFromExcel(buildDoctorFile(false), deptId);

        assertTrue(errors.isEmpty(), "Expected no errors but got: " + errors);

        ArgumentCaptor<List<Doctor>> captor = ArgumentCaptor.forClass(List.class);
        verify(doctorRepository).saveAll(captor.capture());
        List<Doctor> saved = captor.getValue();
        assertEquals(1, saved.size());
        assertEquals(deptId, saved.get(0).getDepartment().getDepartmentId());
    }

    @Test
    @DisplayName("admin import missing departmentName returns row error")
    void adminImportMissingDepartmentNameReturnsRowError() throws Exception {
        List<String> errors = doctorService.importDoctorsFromExcel(buildDoctorFile(false), null);

        assertTrue(errors.contains("Row 2: departmentName is missing"));
        verify(doctorRepository, never()).saveAll(any());
    }
}
