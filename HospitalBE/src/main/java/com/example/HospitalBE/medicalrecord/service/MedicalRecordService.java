package com.example.HospitalBE.medicalrecord.service;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.repository.AppointmentRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceOrderRequest;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordResponse;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordSummaryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.RecordResponse;
import com.example.HospitalBE.medicalrecord.dto.response.PatientVisitHistoryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultResponse;
import com.example.HospitalBE.medicalrecord.mapper.MedicalRecordMapper;
import com.example.HospitalBE.medicalrecord.mapper.TestResultMapper;
import com.example.HospitalBE.medicalrecord.repository.MedicalRecordHistoryRepository;
import com.example.HospitalBE.medicalrecord.repository.MedicalRecordRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultHistoryRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultRepository;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResultItem;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.invoice.service.InvoiceService;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordHistory;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordServiceItem;
import com.example.HospitalBE.medicalrecord.entity.Prescription;
import com.example.HospitalBE.medicalrecord.entity.PrescriptionDetail;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResultItem;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.patient.repository.PatientRepository;
import com.example.HospitalBE.service.repository.ServiceRepository;
import com.example.HospitalBE.user.repository.UserRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MedicalRecordService {

    private static final Set<MedicalRecordStatus> CANCELLABLE =
            EnumSet.of(MedicalRecordStatus.DRAFT, MedicalRecordStatus.CONFIRMED);

    private final MedicalRecordRepository medicalRecordRepository;
    private final TestResultRepository testResultRepository;
    private final MedicalRecordHistoryRepository medicalRecordHistoryRepository;
    private final TestResultHistoryRepository testResultHistoryRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final MedicalRecordAccessService accessService;
    private final MedicalRecordMapper medicalRecordMapper;
    private final TestResultMapper testResultMapper;
    private final ServiceRepository serviceRepository;
    private final InvoiceService invoiceService;
    private final ServiceRequestService serviceRequestService;
    private final InvoiceRepository invoiceRepository;

    // ------------------------------------------------------------------ create

    @Transactional
    public MedicalRecordResponse create(MedicalRecordCreateRequest request) {
        Patient patient;
        Doctor doctor;
        Appointment appointment = null;

        if (request.hasAppointment()) {
            appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new AppException(ErrorCode.APPOINTMENT_NOT_FOUND));
            if (medicalRecordRepository.existsByAppointmentAppointmentId(appointment.getAppointmentId())) {
                throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_EXISTS);
            }
            // The appointment is the source of truth; ids sent by the client are ignored.
            patient = appointment.getPatient();
            doctor = appointment.getSchedule() != null ? appointment.getSchedule().getDoctor() : null;
            if (patient == null || doctor == null) {
                throw new AppException(ErrorCode.MEDICAL_RECORD_DOCTOR_REQUIRED);
            }
        } else {
            if (request.getPatientId() == null) {
                throw new AppException(ErrorCode.MEDICAL_RECORD_PATIENT_REQUIRED);
            }
            if (request.getDoctorId() == null) {
                throw new AppException(ErrorCode.MEDICAL_RECORD_DOCTOR_REQUIRED);
            }
            patient = patientRepository.findById(request.getPatientId())
                    .orElseThrow(() -> new AppException(ErrorCode.PATIENT_NOT_FOUND));
            doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new AppException(ErrorCode.DOCTOR_NOT_FOUND));
            requireDoctorIdentity(doctor);
        }

        MedicalRecord record = MedicalRecord.builder()
                .patient(patient)
                .doctor(doctor)
                .appointment(appointment)
                .visitDate(request.getVisitDate() != null ? request.getVisitDate() : LocalDateTime.now())
                .symptoms(request.getSymptoms())
                .clinicalFindings(request.getClinicalFindings())
                .diagnosis(request.getDiagnosis())
                .treatmentPlan(request.getTreatmentPlan())
                .notes(request.getNotes())
                .status(MedicalRecordStatus.DRAFT)
                .build();

        applyServices(record, request.getServiceIds());

        MedicalRecord saved = medicalRecordRepository.save(record);
        saved.setRecordCode(generateRecordCode(saved));
        saved = medicalRecordRepository.save(saved);

        logAudit(saved, RecordAuditAction.CREATE, accessService.currentUserId(), null, saved);
        log.info("Medical record created id={}, code={}, appointmentId={}",
                saved.getRecordId(), saved.getRecordCode(), request.getAppointmentId());

        return toResponseWithRelations(saved);
    }

    /**
     * A doctor can only create a record assigned to their own account. Admins may assign any doctor.
     */
    public void requireDoctorIdentity(Doctor doctor) {
        if (accessService.isAdmin()) {
            return;
        }
        UUID currentUserId = accessService.currentUserId();
        if (doctor == null || !currentUserId.equals(doctor.getUserId())) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_DOCTOR_MISMATCH);
        }
    }

    // -------------------------------------------------------------------- read

    @Transactional(readOnly = true)
    public PageResponse<MedicalRecordSummaryResponse> getPage(PageRequest request) {
        Map<String, String> filters = request.getFilters() != null
                ? request.getFilters() : Collections.emptyMap();

        String statusValue = filters.get("status");
        MedicalRecordStatus status = null;
        if (statusValue != null && !statusValue.isBlank() && !"All".equalsIgnoreCase(statusValue)) {
            try {
                status = MedicalRecordStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ex) {
                throw new AppException(ErrorCode.INVALID_RECORD_STATUS);
            }
        }

        UUID patientId = parseUuid(filters.get("patientId"));
        UUID doctorId = parseUuid(filters.get("doctorId"));
        UUID departmentId = parseUuid(filters.get("departmentId"));
        LocalDate fromDate = parseDate(filters.get("fromDate"));
        LocalDate toDate = parseDate(filters.get("toDate"));
        String keyword = request.getSearch() == null || request.getSearch().isBlank()
                ? null : request.getSearch().trim().toLowerCase(Locale.ROOT);

        // A doctor always sees only their own records, whatever the client asked for.
        if (!accessService.isAdmin()) {
            doctorId = accessService.currentUserId();
        }

        final MedicalRecordStatus statusFilter = status;
        final UUID patientFilter = patientId;
        final UUID doctorFilter = doctorId;
        final UUID departmentFilter = departmentId;

        Specification<MedicalRecord> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (statusFilter != null) {
                predicates.add(cb.equal(root.get("status"), statusFilter));
            }
            if (patientFilter != null) {
                Join<Object, Object> patient = root.join("patient", JoinType.LEFT);
                predicates.add(cb.equal(patient.get("userId"), patientFilter));
            }
            if (doctorFilter != null) {
                Join<Object, Object> doctor = root.join("doctor", JoinType.LEFT);
                predicates.add(cb.equal(doctor.get("userId"), doctorFilter));
            }
            if (departmentFilter != null) {
                Join<Object, Object> doctor = root.join("doctor", JoinType.LEFT);
                Join<Object, Object> department = doctor.join("department", JoinType.LEFT);
                predicates.add(cb.equal(department.get("departmentId"), departmentFilter));
            }
            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("visitDate"), fromDate.atStartOfDay()));
            }
            if (toDate != null) {
                predicates.add(cb.lessThan(root.get("visitDate"), toDate.plusDays(1).atStartOfDay()));
            }
            if (keyword != null) {
                Join<Object, Object> patient = root.join("patient", JoinType.LEFT);
                Join<Object, Object> patientUser = patient.join("user", JoinType.LEFT);
                String pattern = "%" + keyword + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("recordCode")), pattern),
                        cb.like(cb.lower(root.get("diagnosis")), pattern),
                        cb.like(cb.lower(patientUser.get("fullName")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort.Direction direction = "ASC".equals(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "visitDate"));

        Page<MedicalRecord> page = medicalRecordRepository.findAll(specification, pageable);
        List<MedicalRecordSummaryResponse> items = medicalRecordMapper.toSummaryList(page.getContent());
        for (int i = 0; i < page.getContent().size(); i++) {
            UUID recordId = page.getContent().get(i).getRecordId();
            items.get(i).setTestResultCount(testResultRepository.countByMedicalRecordRecordId(recordId));
        }
        return PageResponse.from(page, items);
    }

    @Transactional(readOnly = true)
    public MedicalRecordResponse getById(UUID recordId) {
        MedicalRecord record = requireRecord(recordId);
        accessService.requireReadAccess(record);
        return toResponseWithRelations(record);
    }

    @Transactional(readOnly = true)
    public List<MedicalRecordSummaryResponse> getMyRecords() {
        UUID patientId = accessService.currentUserId();
        List<MedicalRecord> records = medicalRecordRepository.findAllByPatientIdWithDetails(patientId);
        List<MedicalRecordSummaryResponse> items = medicalRecordMapper.toSummaryList(records);
        for (int i = 0; i < records.size(); i++) {
            items.get(i).setTestResultCount(testResultRepository.countByMedicalRecordRecordId(records.get(i).getRecordId()));
        }
        return items;
    }

    @Transactional(readOnly = true)
    public MedicalRecordResponse getMyRecord(UUID recordId) {
        UUID patientId = accessService.currentUserId();
        MedicalRecord record = medicalRecordRepository.findDetailByIdAndPatient(recordId, patientId)
                .orElseThrow(() -> new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND));
        return toResponseWithRelations(record);
    }

    @Transactional(readOnly = true)
    public PageResponse<RecordResponse> getListMedicalRecordByPatient(PageRequest request, UUID patientId) {
        String statusValue = request.getStatus();
        MedicalRecordStatus status = null;
        if (statusValue != null && !statusValue.isBlank() && !"ALL".equalsIgnoreCase(statusValue.trim())) {
            try {
                status = MedicalRecordStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ex) {
                throw new AppException(ErrorCode.INVALID_RECORD_STATUS);
            }
        }

        String keyword = request.getSearch() == null || request.getSearch().isBlank()
                ? null : request.getSearch().trim().toLowerCase(Locale.ROOT);

        final MedicalRecordStatus statusFilter = status;
        Specification<MedicalRecord> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.join("patient", JoinType.LEFT).get("userId"), patientId));
            if (statusFilter != null) {
                predicates.add(cb.equal(root.get("status"), statusFilter));
            }
            if (keyword != null) {
                Join<Object, Object> doctor = root.join("doctor", JoinType.LEFT);
                Join<Object, Object> doctorUser = doctor.join("user", JoinType.LEFT);
                String pattern = "%" + keyword + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("recordCode")), pattern),
                        cb.like(cb.lower(root.get("diagnosis")), pattern),
                        cb.like(cb.lower(doctorUser.get("fullName")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort.Direction direction = "ASC".equals(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "visitDate"));
        Page<MedicalRecord> page = medicalRecordRepository.findAll(specification, pageable);
        List<RecordResponse> responses = medicalRecordMapper.toRecordResponseList(page.getContent());
        return PageResponse.from(page, responses, medicalRecordRepository.countByPatient_UserId(patientId));
    }

    // ------------------------------------------------------------------ update

    @Transactional
    public MedicalRecordResponse update(UUID recordId, MedicalRecordUpdateRequest request) {
        MedicalRecord record = requireRecord(recordId);
        accessService.requireManageAccess(record);
        if (record.getStatus() != MedicalRecordStatus.DRAFT) {
            throw new AppException(MedicalRecordStatus.CONFIRMED == record.getStatus()
                    ? ErrorCode.MEDICAL_RECORD_NOT_EDITABLE
                    : ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        String before = snapshotMedicalRecord(record);
        applyUpdate(record, request);
        MedicalRecord saved = medicalRecordRepository.save(record);
        logAudit(saved, RecordAuditAction.UPDATE, accessService.currentUserId(), null, before);
        log.info("Medical record updated id={}", recordId);
        return toResponseWithRelations(saved);
    }

    public void applyUpdate(MedicalRecord record, MedicalRecordUpdateRequest request) {
        if (request.getVisitDate() != null) {
            record.setVisitDate(request.getVisitDate());
        }
        record.setSymptoms(request.getSymptoms());
        record.setClinicalFindings(request.getClinicalFindings());
        record.setDiagnosis(request.getDiagnosis());
        record.setTreatmentPlan(request.getTreatmentPlan());
        record.setNotes(request.getNotes());
        if (request.getServiceIds() != null) {
            applyServices(record, request.getServiceIds());
        }
    }

    // ------------------------------------------------- performed services

    private void applyServices(MedicalRecord record, List<UUID> serviceIds) {
        if (serviceIds == null) {
            return;
        }
        List<ServiceOrderRequest> orders = new ArrayList<>();
        for (UUID serviceId : serviceIds) {
            ServiceOrderRequest order = new ServiceOrderRequest();
            order.setServiceId(serviceId);
            orders.add(order);
        }
        // Delegated to ServiceRequestService so the request gets its status, room and
        // price snapshot exactly like a service ordered later during the visit.
        serviceRequestService.orderServices(record, orders);
    }


    @Transactional
    public MedicalRecordResponse confirm(UUID recordId) {
        MedicalRecord record = requireRecord(recordId);
        accessService.requireManageAccess(record);
        if (record.getStatus() == MedicalRecordStatus.CONFIRMED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CONFIRMED);
        }
        if (record.getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        // Every ordered service must be finished (COMPLETED) or CANCELLED before the doctor
        // can sign off the medical record and hand the visit over to the cashier.
        boolean hasIncompleteServices = record.getServices() != null && record.getServices().stream()
                .anyMatch(item -> item.getStatus() != ServiceRequestStatus.COMPLETED
                        && item.getStatus() != ServiceRequestStatus.CANCELLED);
        if (hasIncompleteServices) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_HAS_INCOMPLETE_SERVICES);
        }
        String before = snapshotMedicalRecord(record);
        record.setStatus(MedicalRecordStatus.CONFIRMED);
        record.setConfirmedAt(LocalDateTime.now());
        record.setConfirmedBy(accessService.currentUserId());
        MedicalRecord saved = medicalRecordRepository.save(record);
        logAudit(saved, RecordAuditAction.CONFIRM, accessService.currentUserId(), null, before);

        // The visit now has a price: generate its invoice from consultation fee + completed services.
        generateInvoiceIfNeeded(saved);

        log.info("Medical record confirmed id={}", recordId);
        return toResponseWithRelations(saved);
    }

    /**
     * Creates the invoice for a confirmed visit once: includes the department's
     * consultation service (even when no extra services were ordered) plus every
     * COMPLETED service request. Idempotent per appointment.
     */
    private void generateInvoiceIfNeeded(MedicalRecord record) {
        List<UUID> serviceIds = new ArrayList<>();
        if (record.getServices() != null) {
            record.getServices().stream()
                    .filter(MedicalRecordServiceItem::isBillable)
                    .map(s -> s.getService().getServiceId())
                    .forEach(serviceIds::add);
        }
        UUID consultationServiceId = resolveConsultationServiceId(record);
        if (consultationServiceId != null && !serviceIds.contains(consultationServiceId)) {
            serviceIds.add(0, consultationServiceId);
        }
        if (serviceIds.isEmpty()) {
            log.info("No billable or consultation service found for medical record id={}", record.getRecordId());
            return;
        }
        try {
            InvoiceResponse invoice = invoiceService.createForAppointment(
                    record.getAppointment() != null ? record.getAppointment().getAppointmentId() : null,
                    record.getPatient().getUserId(),
                    serviceIds,
                    "Invoice for medical record " + record.getRecordCode());
            log.info("Invoice generated for medical record id={}, invoice={}",
                    record.getRecordId(), invoice.getInvoiceCode());
        } catch (AppException ex) {
            // A billing problem must not block signing off the clinical record.
            log.warn("Invoice could not be generated for medical record id={}: {}",
                    record.getRecordId(), ex.getErrorCode().getMessage());
        }
    }

    /**
     * Resolves the active consultation fee service ("Khám ...") of the visit's department
     * so visits without extra service orders still receive an invoice for the consultation.
     */
    private UUID resolveConsultationServiceId(MedicalRecord record) {
        UUID departmentId = null;
        if (record.getDoctor() != null && record.getDoctor().getDepartment() != null) {
            departmentId = record.getDoctor().getDepartment().getDepartmentId();
        } else if (record.getAppointment() != null
                && record.getAppointment().getSchedule() != null
                && record.getAppointment().getSchedule().getDepartment() != null) {
            departmentId = record.getAppointment().getSchedule().getDepartment().getDepartmentId();
        }

        List<com.example.HospitalBE.service.entity.Service> candidates = departmentId != null
                ? serviceRepository.findByDepartment_DepartmentIdAndIsActive(departmentId, true)
                : List.of();
        if (candidates == null || candidates.isEmpty()) {
            candidates = serviceRepository.findByIsActive(true);
        }
        if (candidates == null || candidates.isEmpty()) {
            return null;
        }

        final List<com.example.HospitalBE.service.entity.Service> resolved = candidates;
        return resolved.stream()
                .filter(s -> {
                    String name = s.getServiceName() != null ? s.getServiceName().toLowerCase(Locale.ROOT) : "";
                    return name.contains("khám") || name.contains("kham") || name.contains("consultation");
                })
                .min(java.util.Comparator.comparing(s -> s.getPrice() != null ? s.getPrice() : BigDecimal.ZERO))
                .or(() -> resolved.stream()
                        .min(java.util.Comparator.comparing(s -> s.getPrice() != null ? s.getPrice() : BigDecimal.ZERO)))
                .map(com.example.HospitalBE.service.entity.Service::getServiceId)
                .orElse(null);
    }

    @Transactional
    public MedicalRecordResponse cancel(UUID recordId, CancelRequest request) {
        MedicalRecord record = requireRecord(recordId);
        accessService.requireManageAccess(record);
        if (!CANCELLABLE.contains(record.getStatus())) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        String reason = requireReason(request);
        String before = snapshotMedicalRecord(record);
        record.setStatus(MedicalRecordStatus.CANCELLED);
        record.setCancelledAt(LocalDateTime.now());
        record.setCancelledBy(accessService.currentUserId());
        record.setCancelReason(reason);
        MedicalRecord saved = medicalRecordRepository.save(record);

        // Cancelling a record invalidates results that were not yet verified.
        for (TestResult result : testResultRepository.findByMedicalRecordRecordIdOrderByTestDateDesc(recordId)) {
            if (result.getStatus() != TestStatus.VERIFIED && result.getStatus() != TestStatus.CANCELLED) {
                result.setStatus(TestStatus.CANCELLED);
                result.setCancelledAt(LocalDateTime.now());
                result.setCancelledBy(accessService.currentUserId());
                result.setCancelReason("Medical record cancelled: " + reason);
                testResultRepository.save(result);
                testResultHistoryRepository.save(TestResultHistory.builder()
                        .testResultId(result.getTestResultId())
                        .action(RecordAuditAction.CANCEL)
                        .actorId(accessService.currentUserId())
                        .reason(result.getCancelReason())
                        .snapshotJson(snapshotTestResult(result))
                        .build());
            }
        }

        logAudit(saved, RecordAuditAction.CANCEL, accessService.currentUserId(), reason, before);
        log.info("Medical record cancelled id={}", recordId);
        return toResponseWithRelations(saved);
    }

    // ----------------------------------------------------------------- helpers

    public MedicalRecord requireRecord(UUID recordId) {
        return medicalRecordRepository.findDetailById(recordId)
                .orElseThrow(() -> new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND));
    }

    private String requireReason(CancelRequest request) {
        if (request == null || request.getReason() == null || request.getReason().isBlank()) {
            throw new AppException(ErrorCode.CANCEL_REASON_REQUIRED);
        }
        return request.getReason().trim();
    }

    private String generateRecordCode(MedicalRecord record) {
        int year = (record.getVisitDate() != null ? record.getVisitDate() : LocalDateTime.now()).getYear();
        String prefix = String.format("MR-%d-", year);
        for (int attempt = 0; attempt < 20; attempt++) {
            long sequence = medicalRecordRepository.countByRecordCodeStartingWith(prefix) + 1 + attempt;
            String candidate = prefix + String.format("%06d", sequence);
            if (!medicalRecordRepository.existsByRecordCode(candidate)) {
                return candidate;
            }
        }
        String fallback = prefix + record.getRecordId().toString().replace("-", "").substring(0, 6).toUpperCase(Locale.ROOT);
        if (medicalRecordRepository.existsByRecordCode(fallback)) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
        return fallback;
    }

    private void logAudit(MedicalRecord record, RecordAuditAction action, UUID actorId,
                          String reason, Object snapshotSource) {
        medicalRecordHistoryRepository.save(MedicalRecordHistory.builder()
                .recordId(record.getRecordId())
                .action(action)
                .actorId(actorId)
                .reason(reason)
                .snapshotJson(resolveSnapshot(snapshotSource))
                .build());
    }

    private MedicalRecordResponse toResponseWithRelations(MedicalRecord record) {
        MedicalRecordResponse response = medicalRecordMapper.toResponse(record);
        List<TestResult> results = testResultRepository.findAllByRecordWithItems(record.getRecordId());
        List<TestResultResponse> resultResponses = new ArrayList<>();
        for (TestResult result : results) {
            TestResultResponse dto = testResultMapper.toResponse(result);
            dto.setItems(testResultMapper.toItemResponseList(result.getItems()));
            dto.setHistory(testResultMapper.toHistoryResponseList(
                    testResultHistoryRepository.findByTestResultIdOrderByCreatedAtAsc(result.getTestResultId())));
            dto.setPerformedByName(resolveUserName(result.getPerformedBy()));
            dto.setVerifiedByName(resolveUserName(result.getVerifiedBy()));
            resultResponses.add(dto);
        }
        response.setTestResults(resultResponses);
        response.setServices(toServiceEntries(record));
        response.setPrescriptions(toPrescriptionEntries(record));
        if (record.getAppointment() != null) {
            invoiceRepository.findByAppointmentAppointmentId(record.getAppointment().getAppointmentId())
                    .ifPresent(invoice -> {
                        response.setInvoiceId(invoice.getInvoiceId());
                        response.setInvoiceCode(invoice.getInvoiceCode());
                    });
        }
        response.setHistory(medicalRecordMapper.toHistoryResponseList(
                medicalRecordHistoryRepository.findByRecordIdOrderByCreatedAtAsc(record.getRecordId())));
        return response;
    }

    private List<PatientVisitHistoryResponse.ServiceEntry> toServiceEntries(MedicalRecord record) {
        List<PatientVisitHistoryResponse.ServiceEntry> entries = new ArrayList<>();
        if (record.getServices() == null) {
            return entries;
        }
        for (MedicalRecordServiceItem item : record.getServices()) {
            PatientVisitHistoryResponse.ServiceEntry entry = new PatientVisitHistoryResponse.ServiceEntry();
            entry.setServiceId(item.getService() != null ? item.getService().getServiceId() : null);
            entry.setServiceName(item.getService() != null ? item.getService().getServiceName() : null);
            entry.setQuantity(item.getQuantity());
            entry.setUnitPrice(item.getUnitPrice());
            entries.add(entry);
        }
        return entries;
    }

    private List<PatientVisitHistoryResponse.PrescriptionEntry> toPrescriptionEntries(MedicalRecord record) {
        List<PatientVisitHistoryResponse.PrescriptionEntry> entries = new ArrayList<>();
        Prescription prescription = record.getPrescription();
        if (prescription == null || prescription.getDetails() == null) {
            return entries;
        }
        for (PrescriptionDetail detail : prescription.getDetails()) {
            PatientVisitHistoryResponse.PrescriptionEntry entry =
                    new PatientVisitHistoryResponse.PrescriptionEntry();
            entry.setMedicineName(detail.getMedicineName());
            entry.setQuantity(detail.getQuantity() != null ? detail.getQuantity() : 0);
            entry.setInstruction(detail.getInstruction());
            entries.add(entry);
        }
        return entries;
    }

    // ------------------------------------------------------ patient history

    /**
     * Past visits of one patient, newest first. Read-only: a doctor may review the history
     * of a patient they have an appointment with; admins may review any patient.
     */
    @Transactional(readOnly = true)
    public List<PatientVisitHistoryResponse> getPatientHistory(UUID patientId) {
        UUID currentUserId = accessService.currentUserId();
        if (!accessService.isAdmin()) {
            boolean hasAppointment = appointmentRepository.findAll().stream()
                    .anyMatch(a -> a.getPatient() != null
                            && patientId.equals(a.getPatient().getUserId())
                            && a.getSchedule() != null
                            && a.getSchedule().getDoctor() != null
                            && currentUserId.equals(a.getSchedule().getDoctor().getUserId()));
            if (!hasAppointment) {
                throw new AppException(ErrorCode.RECORD_ACCESS_DENIED);
            }
        }

        List<MedicalRecord> records = medicalRecordRepository.findAllByPatientIdWithDetails(patientId);
        List<PatientVisitHistoryResponse> history = new ArrayList<>();
        for (MedicalRecord record : records) {
            if (record.getStatus() == MedicalRecordStatus.CANCELLED) {
                continue;
            }
            PatientVisitHistoryResponse item = new PatientVisitHistoryResponse();
            item.setRecordId(record.getRecordId());
            item.setRecordCode(record.getRecordCode());
            item.setVisitDate(record.getVisitDate());
            item.setDoctorName(record.getDoctor() != null && record.getDoctor().getUser() != null
                    ? record.getDoctor().getUser().getFullName() : null);
            item.setDepartmentName(record.getDoctor() != null && record.getDoctor().getDepartment() != null
                    ? record.getDoctor().getDepartment().getDepartmentName() : null);
            item.setStatus(record.getStatus());
            item.setDiagnosis(record.getDiagnosis());
            item.setTreatmentPlan(record.getTreatmentPlan());
            item.setNotes(record.getNotes());
            item.setTestResultCount(testResultRepository.countByMedicalRecordRecordId(record.getRecordId()));
            item.setServices(toServiceEntries(record));
            item.setPrescriptions(toPrescriptionEntries(record));
            history.add(item);
        }
        history.sort(java.util.Comparator.comparing(PatientVisitHistoryResponse::getVisitDate,
                java.util.Comparator.nullsLast(java.util.Comparator.reverseOrder())));
        return history;
    }

    private String resolveUserName(UUID userId) {
        if (userId == null) {
            return null;
        }
        return userRepository.findById(userId)
                .map(com.example.HospitalBE.user.entity.User::getFullName)
                .orElse(null);
    }
    private String resolveSnapshot(Object source) {
        if (source instanceof String value) {
            return value;
        }
        if (source instanceof TestResult testResult) {
            return snapshotTestResult(testResult);
        }
        if (source instanceof MedicalRecord record) {
            return snapshotMedicalRecord(record);
        }
        return null;
    }

    /** Plain-text snapshot: avoids lazy proxies and Jackson date modules entirely. */
    private String snapshotMedicalRecord(MedicalRecord record) {
        if (record == null) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        sb.append("recordId=").append(record.getRecordId())
                .append("; code=").append(record.getRecordCode())
                .append("; status=").append(record.getStatus())
                .append("; visitDate=").append(record.getVisitDate())
                .append("; symptoms=").append(record.getSymptoms())
                .append("; clinicalFindings=").append(record.getClinicalFindings())
                .append("; diagnosis=").append(record.getDiagnosis())
                .append("; treatmentPlan=").append(record.getTreatmentPlan())
                .append("; notes=").append(record.getNotes())
                .append("; cancelReason=").append(record.getCancelReason());
        return sb.toString();
    }

    private String snapshotTestResult(TestResult result) {
        if (result == null) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        sb.append("testResultId=").append(result.getTestResultId())
                .append("; testType=").append(result.getTestType())
                .append("; testName=").append(result.getTestName())
                .append("; status=").append(result.getStatus())
                .append("; testDate=").append(result.getTestDate())
                .append("; interpretation=").append(result.getInterpretation());
        if (result.getItems() != null) {
            sb.append("; items=");
            for (TestResultItem item : result.getItems()) {
                sb.append("[name=").append(item.getName())
                        .append(", value=").append(item.getValue())
                        .append(", unit=").append(item.getUnit())
                        .append(", referenceRange=").append(item.getReferenceRange())
                        .append(", flag=").append(item.getFlag()).append("]");
            }
        }
        return sb.toString();
    }


    private UUID parseUuid(String value) {
        if (value == null || value.isBlank() || "All".equalsIgnoreCase(value)) {
            return null;
        }
        try {
            return UUID.fromString(value.trim());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(value.trim());
        } catch (Exception ex) {
            return null;
        }
    }

    public long countByStatus(MedicalRecordStatus status) {
        return medicalRecordRepository.countByStatus(status);
    }

    public Map<MedicalRecordStatus, Long> countGroupedByStatus() {
        return medicalRecordRepository.countGroupedByStatus().stream()
                .collect(Collectors.toMap(
                        row -> (MedicalRecordStatus) row[0],
                        row -> ((Number) row[1]).longValue()));
    }
}
