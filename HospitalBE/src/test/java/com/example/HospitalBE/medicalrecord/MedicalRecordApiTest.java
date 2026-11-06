package com.example.HospitalBE.medicalrecord;

import com.example.HospitalBE.medicalrecord.controller.MedicalRecordController;
import com.example.HospitalBE.medicalrecord.controller.TestResultController;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultItemRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordResponse;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordSummaryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultResponse;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordService;
import com.example.HospitalBE.medicalrecord.service.TestResultService;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * HTTP contract of the two controllers: routing, JSON binding/serialization, Bean Validation
 * and the @PreAuthorize rules. Services are mocked, so this needs no database.
 */
@WebMvcTest(controllers = {MedicalRecordController.class, TestResultController.class})
@org.springframework.context.annotation.Import(MedicalRecordApiTest.SliceSecurityConfig.class)
@DisplayName("Medical record & test result HTTP API")
class MedicalRecordApiTest {

    @Autowired private MockMvc mockMvc;

    @MockitoBean private MedicalRecordService medicalRecordService;
    @MockitoBean private TestResultService testResultServiceMock;

    private static final UUID RECORD_ID = UUID.randomUUID();
    private static final UUID RESULT_ID = UUID.randomUUID();
    private static final UUID PATIENT_ID = UUID.randomUUID();
    private static final UUID DOCTOR_ID = UUID.randomUUID();

    @org.springframework.boot.test.context.TestConfiguration
    @org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
    static class SliceSecurityConfig {
        @org.springframework.context.annotation.Bean
        org.springframework.security.web.SecurityFilterChain testFilterChain(
                org.springframework.security.config.annotation.web.builders.HttpSecurity http) throws Exception {
            return http
                    .csrf(csrf -> csrf.disable())
                    .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                    .oauth2ResourceServer(oauth2 -> oauth2.jwt(org.springframework.security.config.Customizer.withDefaults()))
                    .build();
        }

        @org.springframework.context.annotation.Bean
        org.springframework.security.oauth2.jwt.JwtDecoder testJwtDecoder() {
            javax.crypto.SecretKey key = new javax.crypto.spec.SecretKeySpec(
                    "test-secret-key-test-secret-key-32".getBytes(java.nio.charset.StandardCharsets.UTF_8),
                    "HmacSHA256");
            return org.springframework.security.oauth2.jwt.NimbusJwtDecoder.withSecretKey(key)
                    .macAlgorithm(org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256)
                    .build();
        }
    }

    private static RequestPostProcessor as(String role, UUID userId) {
        return jwt()
                .jwt(builder -> builder.claim("userId", userId.toString()))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    private static RequestPostProcessor asDoctor() {
        return as("DOCTOR", DOCTOR_ID);
    }

    private static RequestPostProcessor asPatient() {
        return as("PATIENT", PATIENT_ID);
    }

    private MedicalRecordResponse recordResponse(MedicalRecordStatus status) {
        MedicalRecordResponse response = new MedicalRecordResponse();
        response.setRecordId(RECORD_ID);
        response.setRecordCode("MR-2026-000001");
        response.setPatientId(PATIENT_ID);
        response.setDoctorId(DOCTOR_ID);
        response.setStatus(status);
        return response;
    }

    private TestResultResponse resultResponse(TestStatus status) {
        TestResultResponse response = new TestResultResponse();
        response.setTestResultId(RESULT_ID);
        response.setMedicalRecordId(RECORD_ID);
        response.setTestName("CBC");
        response.setStatus(status);
        return response;
    }

    private String createRecordJson() {
        return """
            {"patientId":"%s","doctorId":"%s","symptoms":"Cough","diagnosis":"Bronchitis"}
            """.formatted(PATIENT_ID, DOCTOR_ID);
    }

    private String createResultJson() {
        return """
            {"medicalRecordId":"%s","testType":"CBC","testName":"Complete Blood Count",
             "items":[{"name":"Hemoglobin","value":"13.5","unit":"g/dL",
                       "referenceRange":"13-17","flag":"NORMAL"}]}
            """.formatted(RECORD_ID);
    }

    // ========================================================= MEDICAL RECORD

    @Nested
    @DisplayName("Medical records")
    class MedicalRecordApi {

        @Test
        @DisplayName("POST returns 201 with the ApiResponse envelope and the DTO fields")
        void create() throws Exception {
            when(medicalRecordService.create(any())).thenReturn(recordResponse(MedicalRecordStatus.DRAFT));

            mockMvc.perform(post("/api/v1/medical-records")
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(createRecordJson()))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.recordId").value(RECORD_ID.toString()))
                    .andExpect(jsonPath("$.data.recordCode").value("MR-2026-000001"))
                    .andExpect(jsonPath("$.data.status").value("DRAFT"));

            ArgumentCaptor<MedicalRecordCreateRequest> captor =
                    ArgumentCaptor.forClass(MedicalRecordCreateRequest.class);
            verify(medicalRecordService).create(captor.capture());
            assertEquals(PATIENT_ID, captor.getValue().getPatientId());
            assertEquals(DOCTOR_ID, captor.getValue().getDoctorId());
            assertEquals("Cough", captor.getValue().getSymptoms());
            assertEquals("Bronchitis", captor.getValue().getDiagnosis());
        }

        @Test
        @DisplayName("list endpoint binds page/size/search/filter")
        void list() throws Exception {
            var page = new com.example.HospitalBE.common.page.PageResponse<MedicalRecordSummaryResponse>();
            page.setData(List.of());
            page.setPage(2);
            page.setSize(20);
            when(medicalRecordService.getPage(any())).thenReturn(page);

            mockMvc.perform(post("/api/v1/medical-records/page")
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                {"page":2,"size":20,"search":"flu",
                                 "filter":{"status":"CONFIRMED","patientId":"%s"}}
                                """.formatted(PATIENT_ID)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.page").value(2));

            ArgumentCaptor<com.example.HospitalBE.common.page.PageRequest> captor =
                    ArgumentCaptor.forClass(com.example.HospitalBE.common.page.PageRequest.class);
            verify(medicalRecordService).getPage(captor.capture());
            var sent = captor.getValue();
            assertEquals(1, sent.getPage(), "getPage() is 0-based (requested page 2)");
            assertEquals(20, sent.getSize());
            assertEquals("flu", sent.getSearch());
            assertEquals("CONFIRMED", sent.getFilters().get("status"));
            assertEquals(PATIENT_ID.toString(), sent.getFilters().get("patientId"));
        }

        @Test
        void detail() throws Exception {
            when(medicalRecordService.getById(RECORD_ID)).thenReturn(recordResponse(MedicalRecordStatus.CONFIRMED));

            mockMvc.perform(get("/api/v1/medical-records/{id}", RECORD_ID).with(asDoctor()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value("CONFIRMED"));
        }

        @Test
        @DisplayName("PUT maps the editable fields")
        void update() throws Exception {
            when(medicalRecordService.update(eq(RECORD_ID), any()))
                    .thenReturn(recordResponse(MedicalRecordStatus.DRAFT));

            mockMvc.perform(put("/api/v1/medical-records/{id}", RECORD_ID)
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                {"symptoms":"Fever","diagnosis":"Flu","treatmentPlan":"Rest",
                                 "clinicalFindings":"38.5C","notes":"Recheck"}
                                """))
                    .andExpect(status().isOk());

            ArgumentCaptor<MedicalRecordUpdateRequest> captor =
                    ArgumentCaptor.forClass(MedicalRecordUpdateRequest.class);
            verify(medicalRecordService).update(eq(RECORD_ID), captor.capture());
            assertEquals("Flu", captor.getValue().getDiagnosis());
            assertEquals("Rest", captor.getValue().getTreatmentPlan());
            assertEquals("38.5C", captor.getValue().getClinicalFindings());
            assertEquals("Recheck", captor.getValue().getNotes());
        }

        @Test
        void confirm() throws Exception {
            when(medicalRecordService.confirm(RECORD_ID)).thenReturn(recordResponse(MedicalRecordStatus.CONFIRMED));

            mockMvc.perform(post("/api/v1/medical-records/{id}/confirm", RECORD_ID).with(asDoctor()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value("CONFIRMED"));
        }

        @Test
        @DisplayName("cancel rejects a blank reason via Bean Validation")
        void cancelRejectsBlankReason() throws Exception {
            mockMvc.perform(post("/api/v1/medical-records/{id}/cancel", RECORD_ID)
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"reason\":\"   \"}"))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.success").value(false))
                    .andExpect(jsonPath("$.message").value(
                            org.hamcrest.Matchers.containsString("Cancel reason must not be blank")));

            verify(medicalRecordService, never()).cancel(any(), any());
        }

        @Test
        void cancelWithReason() throws Exception {
            when(medicalRecordService.cancel(eq(RECORD_ID), any()))
                    .thenReturn(recordResponse(MedicalRecordStatus.CANCELLED));

            mockMvc.perform(post("/api/v1/medical-records/{id}/cancel", RECORD_ID)
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"reason\":\"Duplicate entry\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value("CANCELLED"));

            ArgumentCaptor<CancelRequest> captor = ArgumentCaptor.forClass(CancelRequest.class);
            verify(medicalRecordService).cancel(eq(RECORD_ID), captor.capture());
            assertEquals("Duplicate entry", captor.getValue().getReason());
        }

        @Test
        void patientReadsOwnRecords() throws Exception {
            when(medicalRecordService.getMyRecords()).thenReturn(List.of());
            when(medicalRecordService.getMyRecord(RECORD_ID))
                    .thenReturn(recordResponse(MedicalRecordStatus.CONFIRMED));

            mockMvc.perform(get("/api/v1/medical-records/my").with(asPatient()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
            mockMvc.perform(get("/api/v1/medical-records/my/{id}", RECORD_ID).with(asPatient()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value("CONFIRMED"));
        }
    }

    // =========================================================== TEST RESULT

    @Nested
    @DisplayName("Test results")
    class TestResultApi {

        @Test
        @DisplayName("POST returns 201 and binds the item list")
        void create() throws Exception {
            when(testResultServiceMock.create(any())).thenReturn(resultResponse(TestStatus.DRAFT));
            org.springframework.mock.web.MockMultipartFile imageFile =
                    new org.springframework.mock.web.MockMultipartFile(
                            "image", "test.png", MediaType.IMAGE_PNG_VALUE, "img".getBytes());

            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                            .multipart("/api/v1/test-results")
                            .file(imageFile)
                            .param("medicalRecordId", RECORD_ID.toString())
                            .param("testType", "CBC")
                            .param("testName", "Complete Blood Count")
                            .param("items[0].name", "Hemoglobin")
                            .param("items[0].value", "13.5")
                            .param("items[0].unit", "g/dL")
                            .param("items[0].referenceRange", "13-17")
                            .param("items[0].flag", "NORMAL")
                            .with(asDoctor()))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.data.testResultId").value(RESULT_ID.toString()))
                    .andExpect(jsonPath("$.data.status").value("DRAFT"));

            ArgumentCaptor<TestResultCreateRequest> captor =
                    ArgumentCaptor.forClass(TestResultCreateRequest.class);
            verify(testResultServiceMock).create(captor.capture());
            TestResultCreateRequest request = captor.getValue();
            assertEquals(RECORD_ID, request.getMedicalRecordId());
            assertEquals(1, request.getItems().size());
            TestResultItemRequest item = request.getItems().get(0);
            assertEquals("Hemoglobin", item.getName());
            assertEquals("13.5", item.getValue());
            assertEquals("NORMAL", item.getFlag().name());
        }

        @Test
        @DisplayName("POST binds JSON string items from Swagger multipart form")
        void createWithSwaggerJsonStringItems() throws Exception {
            when(testResultServiceMock.create(any())).thenReturn(resultResponse(TestStatus.DRAFT));
            org.springframework.mock.web.MockMultipartFile imageFile =
                    new org.springframework.mock.web.MockMultipartFile(
                            "image", "test.png", MediaType.IMAGE_PNG_VALUE, "img".getBytes());

            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                            .multipart("/api/v1/test-results")
                            .file(imageFile)
                            .param("medicalRecordId", RECORD_ID.toString())
                            .param("testType", "CBC")
                            .param("testName", "Complete Blood Count")
                            .param("items", "{\"name\":\"Hemoglobin\",\"value\":\"13.5\",\"unit\":\"g/dL\",\"referenceRange\":\"13-17\",\"flag\":\"NORMAL\"}")
                            .with(asDoctor()))
                    .andExpect(status().isCreated());

            ArgumentCaptor<TestResultCreateRequest> captor =
                    ArgumentCaptor.forClass(TestResultCreateRequest.class);
            verify(testResultServiceMock).create(captor.capture());
            assertEquals(1, captor.getValue().getItems().size());
            assertEquals("Hemoglobin", captor.getValue().getItems().get(0).getName());
        }

        @Test
        @DisplayName("create without items is rejected")
        void createWithoutItems() throws Exception {
            org.springframework.mock.web.MockMultipartFile imageFile =
                    new org.springframework.mock.web.MockMultipartFile(
                            "image", "test.png", MediaType.IMAGE_PNG_VALUE, "img".getBytes());

            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                            .multipart("/api/v1/test-results")
                            .file(imageFile)
                            .param("medicalRecordId", RECORD_ID.toString())
                            .param("testName", "CBC")
                            .with(asDoctor()))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.message").value(
                            org.hamcrest.Matchers.containsString("At least one test result item is required")));

            verify(testResultServiceMock, never()).create(any());
        }

        @Test
        @DisplayName("create without a test name is rejected")
        void createWithoutName() throws Exception {
            org.springframework.mock.web.MockMultipartFile imageFile =
                    new org.springframework.mock.web.MockMultipartFile(
                            "image", "test.png", MediaType.IMAGE_PNG_VALUE, "img".getBytes());

            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                            .multipart("/api/v1/test-results")
                            .file(imageFile)
                            .param("medicalRecordId", RECORD_ID.toString())
                            .param("testName", "")
                            .param("items[0].name", "HGB")
                            .param("items[0].value", "13")
                            .with(asDoctor()))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.message").value(
                            org.hamcrest.Matchers.containsString("Test name must not be blank")));
        }

        @Test
        void getByRecord() throws Exception {
            when(testResultServiceMock.getByRecord(RECORD_ID, false))
                    .thenReturn(List.of(resultResponse(TestStatus.DRAFT)));

            mockMvc.perform(get("/api/v1/test-results/record/{recordId}", RECORD_ID).with(asDoctor()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data[0].testName").value("CBC"));
        }

        @Test
        void patientReadsOwnResults() throws Exception {
            when(testResultServiceMock.getMyRecordResults(RECORD_ID)).thenReturn(List.of());

            mockMvc.perform(get("/api/v1/test-results/my/record/{recordId}", RECORD_ID).with(asPatient()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        void update() throws Exception {
            when(testResultServiceMock.update(eq(RESULT_ID), any()))
                    .thenReturn(resultResponse(TestStatus.DRAFT));

            mockMvc.perform(put("/api/v1/test-results/{id}", RESULT_ID)
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                {"medicalRecordId":"%s","interpretation":"Corrected","reason":"Typo",
                                 "items":[{"name":"HGB","value":"14.0"}]}
                                """.formatted(RECORD_ID)))
                    .andExpect(status().isOk());

            ArgumentCaptor<TestResultUpdateRequest> captor =
                    ArgumentCaptor.forClass(TestResultUpdateRequest.class);
            verify(testResultServiceMock).update(eq(RESULT_ID), captor.capture());
            assertEquals("Typo", captor.getValue().getReason());
            assertEquals("Corrected", captor.getValue().getInterpretation());
        }

        @Test
        void verifyEndpoint() throws Exception {
            when(testResultServiceMock.verify(RESULT_ID)).thenReturn(resultResponse(TestStatus.VERIFIED));

            mockMvc.perform(post("/api/v1/test-results/{id}/verify", RESULT_ID).with(asDoctor()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value("VERIFIED"));
        }

        @Test
        void cancelRequiresReason() throws Exception {
            mockMvc.perform(post("/api/v1/test-results/{id}/cancel", RESULT_ID)
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{}"))
                    .andExpect(status().isBadRequest());

            verify(testResultServiceMock, never()).cancel(any(), any());
        }

        @Test
        void cancelWithReason() throws Exception {
            when(testResultServiceMock.cancel(eq(RESULT_ID), any()))
                    .thenReturn(resultResponse(TestStatus.CANCELLED));

            mockMvc.perform(post("/api/v1/test-results/{id}/cancel", RESULT_ID)
                            .with(asDoctor())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"reason\":\"Sample hemolyzed\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.status").value("CANCELLED"));
        }
    }

    // ========================================================== AUTHORIZATION

    @Nested
    @DisplayName("Authorization")
    class Authorization {

        @Test
        @DisplayName("a patient cannot create a medical record")
        void patientCannotCreateRecord() throws Exception {
            mockMvc.perform(post("/api/v1/medical-records")
                            .with(asPatient())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(createRecordJson()))
                    .andExpect(status().isForbidden());

            verify(medicalRecordService, never()).create(any());
        }

        @Test
        @DisplayName("a patient cannot create, verify or cancel test results")
        void patientCannotManageTestResults() throws Exception {
            org.springframework.mock.web.MockMultipartFile imageFile =
                    new org.springframework.mock.web.MockMultipartFile(
                            "image", "test.png", MediaType.IMAGE_PNG_VALUE, "img".getBytes());

            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                            .multipart("/api/v1/test-results")
                            .file(imageFile)
                            .param("medicalRecordId", RECORD_ID.toString())
                            .param("testName", "CBC")
                            .param("items[0].name", "Hemoglobin")
                            .param("items[0].value", "13.5")
                            .with(asPatient()))
                    .andExpect(status().isForbidden());
            mockMvc.perform(post("/api/v1/test-results/{id}/verify", RESULT_ID).with(asPatient()))
                    .andExpect(status().isForbidden());
            mockMvc.perform(post("/api/v1/test-results/{id}/cancel", RESULT_ID)
                            .with(asPatient())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"reason\":\"x\"}"))
                    .andExpect(status().isForbidden());

            verify(testResultServiceMock, never()).create(any());
            verify(testResultServiceMock, never()).verify(any());
            verify(testResultServiceMock, never()).cancel(any(), any());
        }

        @Test
        @DisplayName("a patient cannot use the staff list/detail endpoints")
        void patientCannotUseStaffEndpoints() throws Exception {
            mockMvc.perform(post("/api/v1/medical-records/page")
                            .with(asPatient())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"page\":1,\"size\":10}"))
                    .andExpect(status().isForbidden());
            mockMvc.perform(get("/api/v1/test-results/{id}", RESULT_ID).with(asPatient()))
                    .andExpect(status().isForbidden());

            verify(medicalRecordService, never()).getPage(any());
            verify(testResultServiceMock, never()).getById(any());
        }

        @Test
        @DisplayName("a doctor cannot use the patient-only endpoints")
        void doctorCannotUsePatientEndpoints() throws Exception {
            mockMvc.perform(get("/api/v1/medical-records/my").with(asDoctor()))
                    .andExpect(status().isForbidden());
            mockMvc.perform(get("/api/v1/test-results/my/record/{recordId}", RECORD_ID).with(asDoctor()))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("roles outside DOCTOR/ADMIN/PATIENT are rejected")
        void otherRolesRejected() throws Exception {
            mockMvc.perform(get("/api/v1/medical-records/{id}", RECORD_ID).with(as("CASHIER", PATIENT_ID)))
                    .andExpect(status().isForbidden());
            mockMvc.perform(get("/api/v1/test-results/record/{recordId}", RECORD_ID)
                            .with(as("DEPARTMENTMANAGER", DOCTOR_ID)))
                    .andExpect(status().isForbidden());
        }

        @Test
        @DisplayName("an anonymous caller is rejected")
        void anonymousRejected() throws Exception {
            mockMvc.perform(get("/api/v1/medical-records/{id}", RECORD_ID))
                    .andExpect(status().isUnauthorized());
            mockMvc.perform(get("/api/v1/medical-records/my"))
                    .andExpect(status().isUnauthorized());
        }

        @Test
        @DisplayName("admin can list records and verify test results")
        void adminAllowed() throws Exception {
            var page = new com.example.HospitalBE.common.page.PageResponse<MedicalRecordSummaryResponse>();
            page.setData(List.of());
            when(medicalRecordService.getPage(any())).thenReturn(page);
            when(testResultServiceMock.verify(RESULT_ID)).thenReturn(resultResponse(TestStatus.VERIFIED));

            mockMvc.perform(post("/api/v1/medical-records/page")
                            .with(as("ADMIN", UUID.randomUUID()))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"page\":1,\"size\":10}"))
                    .andExpect(status().isOk());
            mockMvc.perform(post("/api/v1/test-results/{id}/verify", RESULT_ID)
                            .with(as("ADMIN", UUID.randomUUID())))
                    .andExpect(status().isOk());
        }
    }
}
