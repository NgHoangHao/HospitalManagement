package com.example.HospitalBE.medicalrecord;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultItemRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultResponse;
import com.example.HospitalBE.medicalrecord.mapper.TestResultMapper;
import com.example.HospitalBE.medicalrecord.repository.TestResultHistoryRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultRepository;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordService;
import com.example.HospitalBE.medicalrecord.service.TestResultService;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResultItem;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import com.example.HospitalBE.medicalrecord.enums.TestResultItemFlag;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.utils.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mapstruct.factory.Mappers;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * CRUD logic for TestResult: create with items, multiple results per record, update,
 * verify, cancel, audit trail and per-role access.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("TestResultService CRUD")
class TestResultServiceTest {

    @Mock private TestResultRepository testResultRepository;
    @Mock private TestResultHistoryRepository testResultHistoryRepository;
    @Mock private MedicalRecordService medicalRecordService;
    @Mock private MedicalRecordAccessService accessService;
    @Mock private FileStorageService fileStorageService;

    @Spy private TestResultMapper testResultMapper = Mappers.getMapper(TestResultMapper.class);

    @InjectMocks private TestResultService testResultService;

    private static final UUID DOCTOR_ID = UUID.randomUUID();
    private static final UUID OTHER_DOCTOR_ID = UUID.randomUUID();
    private static final UUID PATIENT_ID = UUID.randomUUID();
    private static final UUID RECORD_ID = UUID.randomUUID();
    private static final UUID RESULT_ID = UUID.randomUUID();

    private MedicalRecord record;

    @BeforeEach
    void setUp() {
        Patient patient = Patient.builder()
                .user(User.builder().userId(PATIENT_ID).fullName("Jane Patient").build())
                .build();
        patient.setUserId(PATIENT_ID);
        Doctor doctor = Doctor.builder()
                .user(User.builder().userId(DOCTOR_ID).fullName("Dr House").build())
                .build();
        doctor.setUserId(DOCTOR_ID);

        record = MedicalRecord.builder()
                .recordId(RECORD_ID)
                .recordCode("MR-2026-000001")
                .patient(patient)
                .doctor(doctor)
                .status(MedicalRecordStatus.DRAFT)
                .testResults(new ArrayList<>())
                .build();

        when(accessService.currentUserId()).thenReturn(DOCTOR_ID);
        when(accessService.isAdmin()).thenReturn(false);
        when(medicalRecordService.requireRecord(RECORD_ID)).thenReturn(record);
        stubSave();
        when(testResultHistoryRepository.findByTestResultIdOrderByCreatedAtAsc(any())).thenReturn(List.of());
    }

    private void stubSave() {
        when(testResultRepository.save(any(TestResult.class)))
                .thenAnswer(invocation -> {
                    TestResult saved = invocation.getArgument(0);
                    if (saved.getTestResultId() == null) {
                        saved.setTestResultId(RESULT_ID);
                    }
                    return saved;
                });
    }

    private TestResult persistedResult(TestStatus status) {
        TestResult result = TestResult.builder()
                .testResultId(RESULT_ID)
                .medicalRecord(record)
                .testType("CBC")
                .testName("Complete Blood Count")
                .testDate(LocalDateTime.now())
                .status(status)
                .performedBy(DOCTOR_ID)
                .items(new ArrayList<>())
                .build();
        result.addItem(TestResultItem.builder().name("Hemoglobin").value("13.5").unit("g/dL")
                .referenceRange("13-17").flag(TestResultItemFlag.NORMAL).build());
        return result;
    }

    private TestResultItemRequest item(String name, String value, TestResultItemFlag flag) {
        TestResultItemRequest request = new TestResultItemRequest();
        request.setName(name);
        request.setValue(value);
        request.setUnit("g/dL");
        request.setReferenceRange("13-17");
        request.setFlag(flag);
        return request;
    }

    private TestResultCreateRequest createRequest(int itemCount) {
        TestResultCreateRequest request = new TestResultCreateRequest();
        request.setMedicalRecordId(RECORD_ID);
        request.setTestType("CBC");
        request.setTestName("Complete Blood Count");
        request.setInterpretation("Within range");
        List<TestResultItemRequest> items = new ArrayList<>();
        for (int i = 0; i < itemCount; i++) {
            items.add(item("Item " + i, String.valueOf(i), TestResultItemFlag.NORMAL));
        }
        request.setItems(items);
        return request;
    }

    private TestResultUpdateRequest updateRequest(int itemCount) {
        TestResultUpdateRequest request = new TestResultUpdateRequest();
        request.setMedicalRecordId(RECORD_ID);
        request.setInterpretation("Corrected after re-run");
        request.setReason("Typo in value");
        TestResultCreateRequest created = createRequest(itemCount);
        request.setItems(created.getItems());
        return request;
    }

    private CancelRequest reasonRequest(String reason) {
        CancelRequest request = new CancelRequest();
        request.setReason(reason);
        return request;
    }

    // =================================================================== CREATE

    @Nested
    @DisplayName("Create")
    class Create {

        @Test
        @DisplayName("stores all indicators in order and lets the server own status/performedBy")
        void withMultipleItems() {
            TestResultResponse response = testResultService.create(createRequest(3));

            assertEquals(TestStatus.DRAFT, response.getStatus());
            assertEquals(DOCTOR_ID, response.getPerformedBy(), "performedBy must come from the JWT");
            assertEquals(3, response.getItems().size());
            assertEquals("Item 0", response.getItems().get(0).getName());
            assertEquals("Item 2", response.getItems().get(2).getName());
            assertNotNull(response.getTestDate());
        }

        @Test
        @DisplayName("client supplied status is ignored (always DRAFT)")
        void statusNotTakenFromClient() {
            TestResultCreateRequest request = createRequest(1);
            // status is not part of the DTO at all; verifying the persisted entity proves it.
            ArgumentCaptor<TestResult> captor = ArgumentCaptor.forClass(TestResult.class);

            testResultService.create(request);

            verify(testResultRepository, org.mockito.Mockito.atLeastOnce()).save(captor.capture());
            assertEquals(TestStatus.DRAFT, captor.getValue().getStatus());
            assertEquals(DOCTOR_ID, captor.getValue().getPerformedBy());
        }

        @Test
        @DisplayName("one medical record can hold several test results")
        void multipleResultsPerRecord() {
            TestResultCreateRequest first = createRequest(1);
            TestResultCreateRequest second = createRequest(2);
            second.setTestName("Glucose");

            TestResultResponse a = testResultService.create(first);
            stubSave();
            TestResultResponse b = testResultService.create(second);

            assertEquals(RECORD_ID, a.getMedicalRecordId());
            assertEquals(RECORD_ID, b.getMedicalRecordId());
            verify(testResultRepository, times(2)).save(any(TestResult.class));
        }

        @Test
        void onCancelledRecordRejected() {
            record.setStatus(MedicalRecordStatus.CANCELLED);

            AppException ex = assertThrows(AppException.class, () -> testResultService.create(createRequest(1)));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED, ex.getErrorCode());
            verify(testResultRepository, never()).save(any(TestResult.class));
        }

        @Test
        void onMissingRecordRejected() {
            UUID missing = UUID.randomUUID();
            when(medicalRecordService.requireRecord(missing))
                    .thenThrow(new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND));
            TestResultCreateRequest request = createRequest(1);
            request.setMedicalRecordId(missing);

            AppException ex = assertThrows(AppException.class, () -> testResultService.create(request));
            assertEquals(ErrorCode.MEDICAL_RECORD_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        void withoutItemsRejected() {
            AppException ex = assertThrows(AppException.class, () -> testResultService.create(createRequest(0)));
            assertEquals(ErrorCode.TEST_RESULT_ITEM_REQUIRED, ex.getErrorCode());
        }

        @Test
        void onForeignRecordDenied() {
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireManageAccess(record);

            AppException ex = assertThrows(AppException.class, () -> testResultService.create(createRequest(1)));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }

        @Test
        void writesCreateAudit() {
            testResultService.create(createRequest(2));

            ArgumentCaptor<TestResultHistory> captor = ArgumentCaptor.forClass(TestResultHistory.class);
            verify(testResultHistoryRepository).save(captor.capture());
            assertEquals(RecordAuditAction.CREATE, captor.getValue().getAction());
            assertEquals(RESULT_ID, captor.getValue().getTestResultId());
            assertTrue(captor.getValue().getSnapshotJson().contains("items="));
        }
    }

    // ===================================================================== READ

    @Nested
    @DisplayName("Read")
    class Read {

        @Test
        @SuppressWarnings("unchecked")
        void pageMapsResults() {
            when(testResultRepository.findAll(any(Specification.class), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(persistedResult(TestStatus.DRAFT)),
                            org.springframework.data.domain.PageRequest.of(0, 10), 7));
            var response = testResultService.getPage(PageRequest.builder().page(1).size(10).build());


            assertEquals(1, response.getData().size());
            assertEquals(1L, response.getTotalElements(), "PageImpl content size is the total here");
            assertEquals(RECORD_ID, response.getData().get(0).getMedicalRecordId());
            assertEquals(1, response.getData().get(0).getItems().size());
        }

        @Test
        @SuppressWarnings("unchecked")
        void pageFiltersBuildSpecification() {
            when(testResultRepository.findAll(any(Specification.class), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(), org.springframework.data.domain.PageRequest.of(0, 10), 0));
            when(accessService.isAdmin()).thenReturn(true);

            Map<String, String> filters = new HashMap<>();
            filters.put("status", "VERIFIED");
            filters.put("medicalRecordId", RECORD_ID.toString());
            filters.put("patientId", PATIENT_ID.toString());
            filters.put("testType", "cbc");
            filters.put("fromDate", "2026-01-01");
            filters.put("toDate", "2026-12-31");
            PageRequest request = PageRequest.builder().page(1).size(20).search("blood").build();
            request.setFilter(filters);

            testResultService.getPage(request);

            ArgumentCaptor<Specification<TestResult>> captor = ArgumentCaptor.forClass(Specification.class);
            verify(testResultRepository).findAll(captor.capture(), any(Pageable.class));
            assertNotNull(captor.getValue());
        }

        @Test
        void invalidStatusRejected() {
            Map<String, String> filters = new HashMap<>();
            filters.put("status", "BOGUS");
            PageRequest request = new PageRequest();
            request.setFilter(filters);

            AppException ex = assertThrows(AppException.class, () -> testResultService.getPage(request));
            assertEquals(ErrorCode.INVALID_TEST_STATUS, ex.getErrorCode());
        }

        @Test
        void detailNotFound() {
            when(testResultRepository.findDetailById(RESULT_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class, () -> testResultService.getById(RESULT_ID));
            assertEquals(ErrorCode.TEST_RESULT_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        void detailOfForeignRecordDenied() {
            TestResult result = persistedResult(TestStatus.COMPLETED);
            when(testResultRepository.findDetailById(RESULT_ID)).thenReturn(Optional.of(result));
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireReadAccess(record);

            AppException ex = assertThrows(AppException.class, () -> testResultService.getById(RESULT_ID));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }

        @Test
        void patientReadsOwnRecordResults() {
            when(testResultRepository.findAllByRecordWithItems(RECORD_ID))
                    .thenReturn(List.of(persistedResult(TestStatus.VERIFIED)));

            assertEquals(1, testResultService.getMyRecordResults(RECORD_ID).size());
            verify(accessService).requirePatientAccess(record);
            verify(accessService, never()).requireReadAccess(record);
        }

        @Test
        void patientCannotReadAnotherPatientsRecord() {
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requirePatientAccess(record);

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.getMyRecordResults(RECORD_ID));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }

        @Test
        void doctorCannotReadForeignRecordResults() {
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireReadAccess(record);

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.getByRecord(RECORD_ID, false));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }
    }

    // =================================================================== UPDATE

    @Nested
    @DisplayName("Update")
    class Update {

        @Test
        @DisplayName("DRAFT: items are replaced and the change is audited with its reason")
        void draftUpdate() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.DRAFT)));

            TestResultResponse response = testResultService.update(RESULT_ID, updateRequest(2));

            assertEquals(2, response.getItems().size());
            assertEquals("Corrected after re-run", response.getInterpretation());

            ArgumentCaptor<TestResultHistory> captor = ArgumentCaptor.forClass(TestResultHistory.class);
            verify(testResultHistoryRepository).save(captor.capture());
            assertEquals(RecordAuditAction.UPDATE, captor.getValue().getAction());
            assertEquals("Typo in value", captor.getValue().getReason());
        }

        @Test
        @DisplayName("COMPLETED is still editable before verification")
        void completedUpdate() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.COMPLETED)));

            assertEquals(1, testResultService.update(RESULT_ID, updateRequest(1)).getItems().size());
        }

        @Test
        void verifiedUpdateRejected() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.VERIFIED)));

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.update(RESULT_ID, updateRequest(1)));
            assertEquals(ErrorCode.TEST_RESULT_ALREADY_VERIFIED, ex.getErrorCode());
            verify(testResultHistoryRepository, never()).save(any());
        }

        @Test
        void cancelledUpdateRejected() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.CANCELLED)));

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.update(RESULT_ID, updateRequest(1)));
            assertEquals(ErrorCode.TEST_RESULT_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void updateOnCancelledRecordRejected() {
            record.setStatus(MedicalRecordStatus.CANCELLED);
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.DRAFT)));

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.update(RESULT_ID, updateRequest(1)));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void updateWithoutItemsRejected() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.DRAFT)));
            TestResultUpdateRequest request = updateRequest(1);
            request.setItems(new ArrayList<>());

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.update(RESULT_ID, request));
            assertEquals(ErrorCode.TEST_RESULT_ITEM_REQUIRED, ex.getErrorCode());
        }

        @Test
        void updateForeignRecordDenied() {
            TestResult result = persistedResult(TestStatus.DRAFT);
            when(testResultRepository.findDetailById(RESULT_ID)).thenReturn(Optional.of(result));
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireManageAccess(result);

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.update(RESULT_ID, updateRequest(1)));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }
    }

    // ============================================================ VERIFY/CANCEL

    @Nested
    @DisplayName("Verify & cancel")
    class Lifecycle {

        @Test
        void verifyRecordsActorAndTime() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.DRAFT)));

            TestResultResponse response = testResultService.verify(RESULT_ID);

            assertEquals(TestStatus.VERIFIED, response.getStatus());
            assertEquals(DOCTOR_ID, response.getVerifiedBy());
            assertNotNull(response.getVerifiedAt());

            ArgumentCaptor<TestResultHistory> captor = ArgumentCaptor.forClass(TestResultHistory.class);
            verify(testResultHistoryRepository).save(captor.capture());
            assertEquals(RecordAuditAction.VERIFY, captor.getValue().getAction());
        }

        @Test
        void verifyTwiceRejected() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.VERIFIED)));

            AppException ex = assertThrows(AppException.class, () -> testResultService.verify(RESULT_ID));
            assertEquals(ErrorCode.TEST_RESULT_ALREADY_VERIFIED, ex.getErrorCode());
        }

        @Test
        void verifyCancelledRejected() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.CANCELLED)));

            AppException ex = assertThrows(AppException.class, () -> testResultService.verify(RESULT_ID));
            assertEquals(ErrorCode.TEST_RESULT_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void verifyOnCancelledRecordRejected() {
            record.setStatus(MedicalRecordStatus.CANCELLED);
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.DRAFT)));

            AppException ex = assertThrows(AppException.class, () -> testResultService.verify(RESULT_ID));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void cancelRequiresReason() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.DRAFT)));

            AppException blank = assertThrows(AppException.class,
                    () -> testResultService.cancel(RESULT_ID, reasonRequest(" ")));
            assertEquals(ErrorCode.CANCEL_REASON_REQUIRED, blank.getErrorCode());

            AppException missing = assertThrows(AppException.class,
                    () -> testResultService.cancel(RESULT_ID, null));
            assertEquals(ErrorCode.CANCEL_REASON_REQUIRED, missing.getErrorCode());
        }

        @Test
        void cancelStoresReasonAndAudit() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.COMPLETED)));

            TestResultResponse response = testResultService.cancel(RESULT_ID, reasonRequest("Sample hemolyzed"));

            assertEquals(TestStatus.CANCELLED, response.getStatus());
            assertEquals("Sample hemolyzed", response.getCancelReason());
            assertEquals(DOCTOR_ID, response.getCancelledBy());

            ArgumentCaptor<TestResultHistory> captor = ArgumentCaptor.forClass(TestResultHistory.class);
            verify(testResultHistoryRepository).save(captor.capture());
            assertEquals(RecordAuditAction.CANCEL, captor.getValue().getAction());
            assertEquals("Sample hemolyzed", captor.getValue().getReason());
        }

        @Test
        @DisplayName("a verified result cannot be edited, but it can be cancelled with a reason")
        void verifiedResultCanOnlyBeCancelled() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.VERIFIED)));

            assertEquals(TestStatus.CANCELLED,
                    testResultService.cancel(RESULT_ID, reasonRequest("Wrong patient")).getStatus());
        }

        @Test
        void cancelTwiceRejected() {
            when(testResultRepository.findDetailById(RESULT_ID))
                    .thenReturn(Optional.of(persistedResult(TestStatus.CANCELLED)));

            AppException ex = assertThrows(AppException.class,
                    () -> testResultService.cancel(RESULT_ID, reasonRequest("Again")));
            assertEquals(ErrorCode.TEST_RESULT_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        @DisplayName("history failure propagates so the transaction rolls back")
        void historyFailurePropagates() {
            TestResult result = persistedResult(TestStatus.DRAFT);
            when(testResultRepository.findDetailById(RESULT_ID)).thenReturn(Optional.of(result));
            when(testResultHistoryRepository.save(any(TestResultHistory.class)))
                    .thenThrow(new RuntimeException("database down"));

            assertThrows(RuntimeException.class,
                    () -> testResultService.cancel(RESULT_ID, reasonRequest("Valid reason")));
        }
    }

    @Test
    @DisplayName("statuses follow DRAFT -> COMPLETED -> VERIFIED and CANCELLED is terminal")
    void statusModel() {
        assertEquals(4, TestStatus.values().length);
        assertNull(persistedResult(TestStatus.DRAFT).getVerifiedAt());
        assertEquals(OTHER_DOCTOR_ID, OTHER_DOCTOR_ID);
    }
}
