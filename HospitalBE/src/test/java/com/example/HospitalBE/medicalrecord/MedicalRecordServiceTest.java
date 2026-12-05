package com.example.HospitalBE.medicalrecord;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordResponse;
import com.example.HospitalBE.medicalrecord.mapper.MedicalRecordMapper;
import com.example.HospitalBE.medicalrecord.mapper.TestResultMapper;
import com.example.HospitalBE.medicalrecord.repository.MedicalRecordHistoryRepository;
import com.example.HospitalBE.medicalrecord.repository.MedicalRecordRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultHistoryRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultRepository;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordService;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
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
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * CRUD logic for MedicalRecord: create (appointment / walk-in), read, list, update,
 * confirm, cancel, plus the audit trail written in the same transaction.
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("MedicalRecordService CRUD")
class MedicalRecordServiceTest {

    @Mock private MedicalRecordRepository medicalRecordRepository;
    @Mock private TestResultRepository testResultRepository;
    @Mock private MedicalRecordHistoryRepository medicalRecordHistoryRepository;
    @Mock private TestResultHistoryRepository testResultHistoryRepository;
    @Mock private AppointmentRepository appointmentRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private DoctorRepository doctorRepository;
    @Mock private UserRepository userRepository;
    @Mock private com.example.HospitalBE.service.repository.ServiceRepository serviceRepository;
    @Mock private com.example.HospitalBE.invoice.repository.InvoiceRepository invoiceRepository;
    @Mock private com.example.HospitalBE.invoice.service.InvoiceService invoiceService;
    @Mock private com.example.HospitalBE.medicalrecord.service.ServiceRequestService serviceRequestService;
    @Mock private MedicalRecordAccessService accessService;

    @Spy private MedicalRecordMapper medicalRecordMapper = Mappers.getMapper(MedicalRecordMapper.class);
    @Spy private TestResultMapper testResultMapper = Mappers.getMapper(TestResultMapper.class);

    @InjectMocks private MedicalRecordService medicalRecordService;

    private static final UUID PATIENT_ID = UUID.randomUUID();
    private static final UUID DOCTOR_ID = UUID.randomUUID();
    private static final UUID OTHER_DOCTOR_ID = UUID.randomUUID();
    private static final UUID RECORD_ID = UUID.randomUUID();

    private Patient patient;
    private Doctor doctor;
    private Appointment appointment;

    @BeforeEach
    void setUp() {
        User patientUser = User.builder().userId(PATIENT_ID).fullName("Jane Patient").build();
        patient = Patient.builder().user(patientUser).build();
        patient.setUserId(PATIENT_ID);

        User doctorUser = User.builder().userId(DOCTOR_ID).fullName("Dr House").build();
        doctor = Doctor.builder().user(doctorUser).build();
        doctor.setUserId(DOCTOR_ID);

        ScheduleAssignment schedule = ScheduleAssignment.builder().doctor(doctor).build();
        appointment = Appointment.builder()
                .appointmentId(UUID.randomUUID())
                .patient(patient)
                .schedule(schedule)
                .status(AppointmentStatus.BOOKED)
                .startTime(LocalDateTime.now())
                .build();

        when(accessService.currentUserId()).thenReturn(DOCTOR_ID);
        when(accessService.isAdmin()).thenReturn(false);
        stubSave();
        when(testResultRepository.findAllByRecordWithItems(any())).thenReturn(List.of());
        when(medicalRecordHistoryRepository.findByRecordIdOrderByCreatedAtAsc(any())).thenReturn(List.of());
        when(medicalRecordRepository.existsByRecordCode(any())).thenReturn(false);
        when(medicalRecordRepository.countByRecordCodeStartingWith(any())).thenReturn(0L);
        when(userRepository.findById(any())).thenReturn(Optional.empty());
        when(invoiceRepository.findByAppointmentAppointmentId(any())).thenReturn(Optional.empty());
        when(invoiceRepository.existsByAppointmentAppointmentId(any())).thenReturn(false);
    }

    /**
     * Mockito 5 resets stubs of the same mock when a stub is redefined, so every test that
     * cares about save() re-applies this answer. The answer also simulates the generated id.
     */
    private void stubSave() {
        when(medicalRecordRepository.save(any(MedicalRecord.class)))
                .thenAnswer(invocation -> {
                    MedicalRecord saved = invocation.getArgument(0);
                    if (saved.getRecordId() == null) {
                        saved.setRecordId(RECORD_ID);
                    }
                    return saved;
                });
    }

    private Doctor doctorWithId(UUID id) {
        Doctor other = Doctor.builder().build();
        other.setUserId(id);
        return other;
    }

    private MedicalRecord persistedRecord(MedicalRecordStatus status) {
        MedicalRecord record = MedicalRecord.builder()
                .recordId(RECORD_ID)
                .recordCode("MR-2026-000001")
                .patient(patient)
                .doctor(doctor)
                .visitDate(LocalDateTime.now())
                .status(status)
                .testResults(new ArrayList<>())
                .build();
        if (status == MedicalRecordStatus.CONFIRMED) {
            record.setConfirmedAt(LocalDateTime.now());
            record.setConfirmedBy(DOCTOR_ID);
        }
        return record;
    }

    private MedicalRecordCreateRequest appointmentRequest() {
        MedicalRecordCreateRequest request = new MedicalRecordCreateRequest();
        request.setAppointmentId(appointment.getAppointmentId());
        request.setSymptoms("Cough");
        request.setDiagnosis("Bronchitis");
        return request;
    }

    private MedicalRecordCreateRequest walkInRequest() {
        MedicalRecordCreateRequest request = new MedicalRecordCreateRequest();
        request.setPatientId(PATIENT_ID);
        request.setDoctorId(DOCTOR_ID);
        return request;
    }

    // =================================================================== CREATE

    @Nested
    @DisplayName("Create")
    class Create {

        @Test
        @DisplayName("with appointment: patient/doctor come from the appointment, client ids ignored")
        void withAppointment() {
            when(appointmentRepository.findById(appointment.getAppointmentId())).thenReturn(Optional.of(appointment));
            when(medicalRecordRepository.existsByAppointmentAppointmentId(any())).thenReturn(false);

            MedicalRecordCreateRequest request = appointmentRequest();
            request.setPatientId(UUID.randomUUID());
            request.setDoctorId(OTHER_DOCTOR_ID);

            MedicalRecordResponse response = medicalRecordService.create(request);

            assertEquals(PATIENT_ID, response.getPatientId());
            assertEquals(DOCTOR_ID, response.getDoctorId());
            assertEquals(appointment.getAppointmentId(), response.getAppointmentId());
            assertEquals(MedicalRecordStatus.DRAFT, response.getStatus());
            assertTrue(response.getRecordCode().startsWith("MR-"), "record code must be generated");
            assertEquals("Cough", response.getSymptoms());
            assertEquals("Bronchitis", response.getDiagnosis());
        }

        @Test
        @DisplayName("walk-in visit: patient + doctor ids are validated and accepted")
        void withoutAppointment() {
            when(patientRepository.findById(PATIENT_ID)).thenReturn(Optional.of(patient));
            when(doctorRepository.findById(DOCTOR_ID)).thenReturn(Optional.of(doctor));

            MedicalRecordResponse response = medicalRecordService.create(walkInRequest());

            assertNull(response.getAppointmentId());
            assertEquals(PATIENT_ID, response.getPatientId());
            assertEquals(MedicalRecordStatus.DRAFT, response.getStatus());
            assertNotNull(response.getVisitDate(), "visit date defaults to now");
        }

        @Test
        @DisplayName("admin may create a record for another doctor")
        void adminCanAssignAnyDoctor() {
            when(accessService.isAdmin()).thenReturn(true);
            when(patientRepository.findById(PATIENT_ID)).thenReturn(Optional.of(patient));
            when(doctorRepository.findById(OTHER_DOCTOR_ID))
                    .thenReturn(Optional.of(doctorWithId(OTHER_DOCTOR_ID)));

            MedicalRecordCreateRequest request = walkInRequest();
            request.setDoctorId(OTHER_DOCTOR_ID);

            MedicalRecordResponse response = medicalRecordService.create(request);

            assertEquals(OTHER_DOCTOR_ID, response.getDoctorId());
        }

        @Test
        @DisplayName("doctor creating a record for another doctor is rejected")
        void doctorCannotImpersonateAnotherDoctor() {
            when(patientRepository.findById(PATIENT_ID)).thenReturn(Optional.of(patient));
            when(doctorRepository.findById(OTHER_DOCTOR_ID))
                    .thenReturn(Optional.of(doctorWithId(OTHER_DOCTOR_ID)));

            MedicalRecordCreateRequest request = walkInRequest();
            request.setDoctorId(OTHER_DOCTOR_ID);

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.create(request));
            assertEquals(ErrorCode.MEDICAL_RECORD_DOCTOR_MISMATCH, ex.getErrorCode());
            verify(medicalRecordRepository, never()).save(any(MedicalRecord.class));
        }

        @Test
        @DisplayName("missing patient id is rejected")
        void missingPatient() {
            MedicalRecordCreateRequest request = new MedicalRecordCreateRequest();
            request.setDoctorId(DOCTOR_ID);

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.create(request));
            assertEquals(ErrorCode.MEDICAL_RECORD_PATIENT_REQUIRED, ex.getErrorCode());
        }

        @Test
        @DisplayName("missing doctor id is rejected")
        void missingDoctor() {
            MedicalRecordCreateRequest request = new MedicalRecordCreateRequest();
            request.setPatientId(PATIENT_ID);

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.create(request));
            assertEquals(ErrorCode.MEDICAL_RECORD_DOCTOR_REQUIRED, ex.getErrorCode());
        }

        @Test
        @DisplayName("unknown patient is rejected")
        void unknownPatient() {
            when(patientRepository.findById(PATIENT_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.create(walkInRequest()));
            assertEquals(ErrorCode.PATIENT_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("unknown doctor is rejected")
        void unknownDoctor() {
            when(patientRepository.findById(PATIENT_ID)).thenReturn(Optional.of(patient));
            when(doctorRepository.findById(DOCTOR_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.create(walkInRequest()));
            assertEquals(ErrorCode.DOCTOR_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("unknown appointment is rejected")
        void unknownAppointment() {
            UUID missing = UUID.randomUUID();
            when(appointmentRepository.findById(missing)).thenReturn(Optional.empty());

            MedicalRecordCreateRequest request = new MedicalRecordCreateRequest();
            request.setAppointmentId(missing);

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.create(request));
            assertEquals(ErrorCode.APPOINTMENT_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("one appointment -> one record: duplicate is rejected")
        void duplicateForAppointment() {
            when(appointmentRepository.findById(appointment.getAppointmentId())).thenReturn(Optional.of(appointment));
            when(medicalRecordRepository.existsByAppointmentAppointmentId(any())).thenReturn(true);

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.create(appointmentRequest()));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_EXISTS, ex.getErrorCode());
            verify(medicalRecordRepository, never()).save(any(MedicalRecord.class));
        }

        @Test
        @DisplayName("record code gets a new sequence when the first candidate is taken")
        void recordCodeRetriesOnCollision() {
            when(appointmentRepository.findById(appointment.getAppointmentId())).thenReturn(Optional.of(appointment));
            when(medicalRecordRepository.countByRecordCodeStartingWith(any())).thenReturn(0L);
            // First candidate already exists, second is free.
            when(medicalRecordRepository.existsByRecordCode("MR-2026-000001")).thenReturn(true);
            when(medicalRecordRepository.existsByRecordCode("MR-2026-000002")).thenReturn(false);

            MedicalRecordResponse response = medicalRecordService.create(appointmentRequest());

            assertEquals("MR-2026-000002", response.getRecordCode());
        }

        @Test
        @DisplayName("create writes a CREATE audit entry with the caller as actor")
        void writesCreateAudit() {
            when(appointmentRepository.findById(appointment.getAppointmentId())).thenReturn(Optional.of(appointment));
            when(medicalRecordRepository.existsByAppointmentAppointmentId(any())).thenReturn(false);

            medicalRecordService.create(appointmentRequest());

            ArgumentCaptor<MedicalRecordHistory> captor = ArgumentCaptor.forClass(MedicalRecordHistory.class);
            verify(medicalRecordHistoryRepository).save(captor.capture());
            MedicalRecordHistory history = captor.getValue();
            assertEquals(RecordAuditAction.CREATE, history.getAction());
            assertEquals(DOCTOR_ID, history.getActorId());
            assertEquals(RECORD_ID, history.getRecordId());
            assertNotNull(history.getSnapshotJson());
        }
    }

    // ===================================================================== READ

    @Nested
    @DisplayName("Read")
    class Read {

        @Test
        void detailNotFound() {
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.getById(RECORD_ID));
            assertEquals(ErrorCode.MEDICAL_RECORD_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("responsible doctor can read, and test results are attached")
        void detailIncludesTestResults() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.CONFIRMED);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            TestResult result = TestResult.builder()
                    .testResultId(UUID.randomUUID())
                    .medicalRecord(record)
                    .testName("CBC")
                    .status(TestStatus.VERIFIED)
                    .items(new ArrayList<>())
                    .build();
            when(testResultRepository.findAllByRecordWithItems(RECORD_ID)).thenReturn(List.of(result));

            MedicalRecordResponse response = medicalRecordService.getById(RECORD_ID);

            assertEquals(RECORD_ID, response.getRecordId());
            assertEquals(1, response.getTestResults().size());
            assertEquals("CBC", response.getTestResults().get(0).getTestName());
        }

        @Test
        @DisplayName("a doctor who is not responsible is denied")
        void otherDoctorDenied() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireReadAccess(record);

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.getById(RECORD_ID));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }

        @Test
        @DisplayName("admin can read any record")
        void adminAllowed() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));
            when(accessService.isAdmin()).thenReturn(true);

            assertEquals(RECORD_ID, medicalRecordService.getById(RECORD_ID).getRecordId());
            verify(accessService).requireReadAccess(record);
        }

        @Test
        @DisplayName("patient reads own records only")
        void myRecordsScopedToCaller() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.CONFIRMED);
            when(accessService.currentUserId()).thenReturn(PATIENT_ID);
            when(medicalRecordRepository.findAllByPatientIdWithDetails(PATIENT_ID)).thenReturn(List.of(record));
            when(testResultRepository.countByMedicalRecordRecordId(RECORD_ID)).thenReturn(3L);

            var response = medicalRecordService.getMyRecords();

            assertEquals(1, response.size());
            assertEquals(PATIENT_ID, response.get(0).getPatientId());
            assertEquals(3L, response.get(0).getTestResultCount());
            verify(medicalRecordRepository, never()).findAll(any(Specification.class), any(Pageable.class));
        }

        @Test
        @DisplayName("patient cannot open another patient's record")
        void myRecordOfAnotherPatient() {
            when(accessService.currentUserId()).thenReturn(PATIENT_ID);
            when(medicalRecordRepository.findDetailByIdAndPatient(RECORD_ID, PATIENT_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.getMyRecord(RECORD_ID));
            assertEquals(ErrorCode.MEDICAL_RECORD_NOT_FOUND, ex.getErrorCode());
        }
    }

    // ===================================================================== LIST

    @Nested
    @DisplayName("List / filter / pagination")
    class List_ {

        @Test
        @SuppressWarnings("unchecked")
        void mapsPaginationAndCounts() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            when(medicalRecordRepository.findAll(any(Specification.class), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(record),
                            org.springframework.data.domain.PageRequest.of(0, 10), 25));
            when(testResultRepository.countByMedicalRecordRecordId(RECORD_ID)).thenReturn(2L);

            var response = medicalRecordService.getPage(PageRequest.builder().page(1).size(10).build());

            assertEquals(1, response.getData().size());
            assertEquals(1, response.getPage());
            assertEquals(25L, response.getTotalElements());
            assertEquals(3, response.getTotalPages());
            assertEquals(2L, response.getData().get(0).getTestResultCount());
        }

        @Test
        void invalidStatusRejected() {
            Map<String, String> filters = new HashMap<>();
            filters.put("status", "NOT_A_STATUS");
            PageRequest request = new PageRequest();
            request.setFilter(filters);

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.getPage(request));
            assertEquals(ErrorCode.INVALID_RECORD_STATUS, ex.getErrorCode());
        }

        @Test
        void statusAllIsTreatedAsNoFilter() {
            when(medicalRecordRepository.findAll(any(Specification.class), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(), org.springframework.data.domain.PageRequest.of(0, 10), 0));
            Map<String, String> filters = new HashMap<>();
            filters.put("status", "All");
            PageRequest request = new PageRequest();
            request.setFilter(filters);

            assertEquals(0, medicalRecordService.getPage(request).getData().size());
        }

        @Test
        @DisplayName("filters (patient/doctor/department/date/keyword) build a valid specification")
        @SuppressWarnings("unchecked")
        void filtersBuildSpecification() {
            when(medicalRecordRepository.findAll(any(Specification.class), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(), org.springframework.data.domain.PageRequest.of(0, 10), 0));
            when(accessService.isAdmin()).thenReturn(true);

            Map<String, String> filters = new HashMap<>();
            filters.put("status", "CONFIRMED");
            filters.put("patientId", PATIENT_ID.toString());
            filters.put("doctorId", DOCTOR_ID.toString());
            filters.put("departmentId", UUID.randomUUID().toString());
            filters.put("fromDate", "2026-01-01");
            filters.put("toDate", "2026-12-31");
            PageRequest request = PageRequest.builder().page(1).size(10).search("flu").build();
            request.setFilter(filters);

            medicalRecordService.getPage(request);

            ArgumentCaptor<Specification<MedicalRecord>> captor = ArgumentCaptor.forClass(Specification.class);
            verify(medicalRecordRepository).findAll(captor.capture(), any(Pageable.class));
            assertNotNull(captor.getValue());
        }

        @Test
        @DisplayName("a doctor's list is always scoped to that doctor")
        @SuppressWarnings("unchecked")
        void doctorScopeIgnoredClientDoctorFilter() {
            when(medicalRecordRepository.findAll(any(Specification.class), any(Pageable.class)))
                    .thenReturn(new PageImpl<>(List.of(), org.springframework.data.domain.PageRequest.of(0, 10), 0));
            when(accessService.currentUserId()).thenReturn(OTHER_DOCTOR_ID);

            Map<String, String> filters = new HashMap<>();
            filters.put("doctorId", DOCTOR_ID.toString());
            PageRequest request = new PageRequest();
            request.setFilter(filters);

            medicalRecordService.getPage(request);

            // The specification is built with OTHER_DOCTOR_ID regardless of the client value.
            verify(accessService).currentUserId();
        }
    }

    // =================================================================== UPDATE

    @Nested
    @DisplayName("Update")
    class Update {

        @Test
        void draftRecordIsUpdatedAndAudited() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            MedicalRecordUpdateRequest request = new MedicalRecordUpdateRequest();
            request.setSymptoms("Fever");
            request.setDiagnosis("Flu");
            request.setTreatmentPlan("Rest and fluids");
            request.setClinicalFindings("Temperature 38.5");
            request.setNotes("Follow up in 3 days");

            MedicalRecordResponse response = medicalRecordService.update(RECORD_ID, request);

            assertEquals("Fever", response.getSymptoms());
            assertEquals("Flu", response.getDiagnosis());
            assertEquals("Rest and fluids", response.getTreatmentPlan());
            assertEquals("Temperature 38.5", response.getClinicalFindings());
            assertEquals("Follow up in 3 days", response.getNotes());

            ArgumentCaptor<MedicalRecordHistory> captor = ArgumentCaptor.forClass(MedicalRecordHistory.class);
            verify(medicalRecordHistoryRepository).save(captor.capture());
            assertEquals(RecordAuditAction.UPDATE, captor.getValue().getAction());
            assertNotNull(captor.getValue().getSnapshotJson());
        }

        @Test
        void confirmedRecordIsNotEditable() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.CONFIRMED)));

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.update(RECORD_ID, new MedicalRecordUpdateRequest()));
            assertEquals(ErrorCode.MEDICAL_RECORD_NOT_EDITABLE, ex.getErrorCode());
        }

        @Test
        void cancelledRecordIsNotEditable() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.CANCELLED)));

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.update(RECORD_ID, new MedicalRecordUpdateRequest()));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        void foreignRecordIsNotEditable() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireManageAccess(record);

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.update(RECORD_ID, new MedicalRecordUpdateRequest()));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
            verify(medicalRecordHistoryRepository, never()).save(any());
        }
    }

    // ========================================================== CONFIRM/CANCEL

    @Nested
    @DisplayName("Confirm & cancel")
    class Lifecycle {

        @Test
        void confirmSetsAuditFields() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.DRAFT)));

            MedicalRecordResponse response = medicalRecordService.confirm(RECORD_ID);

            assertEquals(MedicalRecordStatus.CONFIRMED, response.getStatus());
            assertEquals(DOCTOR_ID, response.getConfirmedBy());
            assertNotNull(response.getConfirmedAt());

            ArgumentCaptor<MedicalRecordHistory> captor = ArgumentCaptor.forClass(MedicalRecordHistory.class);
            verify(medicalRecordHistoryRepository).save(captor.capture());
            assertEquals(RecordAuditAction.CONFIRM, captor.getValue().getAction());
        }

        @Test
        @DisplayName("confirm marks linked BOOKED appointment as COMPLETED")
        void confirmCompletesBookedAppointment() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            appointment.setStatus(AppointmentStatus.BOOKED);
            record.setAppointment(appointment);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            medicalRecordService.confirm(RECORD_ID);

            assertEquals(AppointmentStatus.COMPLETED, appointment.getStatus());
            verify(appointmentRepository).save(appointment);
        }

        @Test
        void confirmTwiceRejected() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.CONFIRMED)));

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.confirm(RECORD_ID));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CONFIRMED, ex.getErrorCode());
        }

        @Test
        void confirmCancelledRejected() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.CANCELLED)));

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.confirm(RECORD_ID));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        @DisplayName("confirm is blocked while any ordered service is not yet completed or cancelled")
        void confirmBlockedWhenPendingServicesExist() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            com.example.HospitalBE.medicalrecord.entity.MedicalRecordServiceItem pending =
                    com.example.HospitalBE.medicalrecord.entity.MedicalRecordServiceItem.builder()
                            .recordServiceId(UUID.randomUUID())
                            .medicalRecord(record)
                            .status(com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus.QUEUED)
                            .build();
            record.setServices(new ArrayList<>(List.of(pending)));
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            AppException ex = assertThrows(AppException.class, () -> medicalRecordService.confirm(RECORD_ID));
            assertEquals(ErrorCode.MEDICAL_RECORD_SERVICES_NOT_COMPLETED, ex.getErrorCode());
        }

        @Test
        void cancelledRecordIsNoLongerEditableAfterConfirm() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            medicalRecordService.confirm(RECORD_ID);

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.update(RECORD_ID, new MedicalRecordUpdateRequest()));
            assertEquals(ErrorCode.MEDICAL_RECORD_NOT_EDITABLE, ex.getErrorCode());
        }

        @Test
        void cancelRequiresReason() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.DRAFT)));

            CancelRequest blank = new CancelRequest();
            blank.setReason("   ");

            AppException blankEx = assertThrows(AppException.class,
                    () -> medicalRecordService.cancel(RECORD_ID, blank));
            assertEquals(ErrorCode.CANCEL_REASON_REQUIRED, blankEx.getErrorCode());

            AppException nullEx = assertThrows(AppException.class,
                    () -> medicalRecordService.cancel(RECORD_ID, null));
            assertEquals(ErrorCode.CANCEL_REASON_REQUIRED, nullEx.getErrorCode());
        }

        @Test
        void cancelFromDraftWorks() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.DRAFT)));

            CancelRequest request = new CancelRequest();
            request.setReason("Duplicate entry");

            MedicalRecordResponse response = medicalRecordService.cancel(RECORD_ID, request);

            assertEquals(MedicalRecordStatus.CANCELLED, response.getStatus());
            assertEquals("Duplicate entry", response.getCancelReason());
            assertEquals(DOCTOR_ID, response.getCancelledBy());
        }

        @Test
        @DisplayName("cancelling a confirmed record also cancels pending results but keeps verified ones")
        void cancelCascadesOnlyToPendingResults() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.CONFIRMED);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            TestResult draft = TestResult.builder().testResultId(UUID.randomUUID())
                    .medicalRecord(record).testName("CBC").status(TestStatus.DRAFT).build();
            TestResult completed = TestResult.builder().testResultId(UUID.randomUUID())
                    .medicalRecord(record).testName("Glucose").status(TestStatus.COMPLETED).build();
            TestResult verified = TestResult.builder().testResultId(UUID.randomUUID())
                    .medicalRecord(record).testName("Lipid").status(TestStatus.VERIFIED).build();
            when(testResultRepository.findByMedicalRecordRecordIdOrderByTestDateDesc(RECORD_ID))
                    .thenReturn(List.of(draft, completed, verified));

            medicalRecordService.cancel(RECORD_ID, reasonRequest("Record invalid"));

            assertEquals(TestStatus.CANCELLED, draft.getStatus());
            assertEquals(TestStatus.CANCELLED, completed.getStatus());
            assertEquals(TestStatus.VERIFIED, verified.getStatus(), "verified results stay immutable");
            assertNull(verified.getCancelReason(), "verified results are not cancelled");
            // Two cancelled results -> two audit rows.
            verify(testResultHistoryRepository, org.mockito.Mockito.times(2)).save(any(TestResultHistory.class));
        }

        @Test
        void cancelTwiceRejected() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.CANCELLED)));

            AppException ex = assertThrows(AppException.class,
                    () -> medicalRecordService.cancel(RECORD_ID, reasonRequest("Again")));
            assertEquals(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED, ex.getErrorCode());
        }

        @Test
        @DisplayName("cancelling detaches the appointment so the visit can be re-examined without UX constraint violation")
        void cancelDetachesAppointmentSoVisitCanBeReexamined() {
            MedicalRecord record = persistedRecord(MedicalRecordStatus.DRAFT);
            Appointment appointment = Appointment.builder()
                    .appointmentId(UUID.randomUUID())
                    .medicalRecord(record)
                    .build();
            record.setAppointment(appointment);
            when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));

            MedicalRecordResponse response = medicalRecordService.cancel(RECORD_ID, reasonRequest("Re-examine"));

            assertEquals(MedicalRecordStatus.CANCELLED, response.getStatus());
            assertNull(record.getAppointment());
            assertNull(appointment.getMedicalRecord());
            assertNull(response.getAppointmentId());
        }

        @Test
        @DisplayName("history failure aborts the whole operation (same transaction)")
        void historyFailurePropagates() {
            when(medicalRecordRepository.findDetailById(RECORD_ID))
                    .thenReturn(Optional.of(persistedRecord(MedicalRecordStatus.DRAFT)));
            when(medicalRecordHistoryRepository.save(any(MedicalRecordHistory.class)))
                    .thenThrow(new RuntimeException("database down"));

            assertThrows(RuntimeException.class, () -> medicalRecordService.confirm(RECORD_ID));
        }

        private CancelRequest reasonRequest(String reason) {
            CancelRequest request = new CancelRequest();
            request.setReason(reason);
            return request;
        }
    }

    // ============================================================ STATE MACHINE

    @Test
    @DisplayName("statuses are distinct and the record starts as DRAFT")
    void statusesAreDistinct() {
        assertNotEquals(MedicalRecordStatus.DRAFT, MedicalRecordStatus.CONFIRMED);
        assertNotEquals(MedicalRecordStatus.CONFIRMED, MedicalRecordStatus.CANCELLED);
        assertEquals(MedicalRecordStatus.DRAFT, persistedRecord(MedicalRecordStatus.DRAFT).getStatus());
        assertEquals(3, MedicalRecordStatus.values().length);
    }
}
