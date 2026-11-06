package com.example.HospitalBE.medicalrecord.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultItemRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.response.ResultResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultResponse;
import com.example.HospitalBE.medicalrecord.mapper.TestResultMapper;
import com.example.HospitalBE.medicalrecord.repository.TestResultHistoryRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultRepository;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResultItem;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.RecordAuditAction;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import com.example.HospitalBE.utils.FileStorageService;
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
public class TestResultService {

    private static final Set<TestStatus> EDITABLE = EnumSet.of(TestStatus.DRAFT, TestStatus.COMPLETED);
    private static final Set<TestStatus> CANCELLABLE =
            EnumSet.of(TestStatus.DRAFT, TestStatus.COMPLETED, TestStatus.VERIFIED);

    private final TestResultRepository testResultRepository;
    private final TestResultHistoryRepository testResultHistoryRepository;
    private final MedicalRecordService medicalRecordService;
    private final MedicalRecordAccessService accessService;
    private final TestResultMapper testResultMapper;
    private final FileStorageService fileStorageService;

    // ------------------------------------------------------------------ create

    @Transactional
    public TestResultResponse create(TestResultCreateRequest request) {
        MedicalRecord record = medicalRecordService.requireRecord(request.getMedicalRecordId());
        accessService.requireManageAccess(record);
        if (record.getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new AppException(ErrorCode.TEST_RESULT_ITEM_REQUIRED);
        }

        String testResultUrl = null;
        if (request.getImage() != null && !request.getImage().isEmpty()) {
            testResultUrl = fileStorageService.saveFile(request.getImage());
        }

        TestResult result = TestResult.builder()
                .medicalRecord(record)
                .testType(request.getTestType())
                .testName(request.getTestName())
                .testDate(request.getTestDate() != null ? request.getTestDate() : LocalDateTime.now())
                .interpretation(request.getInterpretation())
                .testResultUrl(testResultUrl)
                .status(TestStatus.DRAFT)
                .performedBy(accessService.currentUserId())
                .items(new ArrayList<>())
                .build();
        applyItems(result, request.getItems());
        applySummary(result);

        TestResult saved = testResultRepository.save(result);
        logAudit(saved, RecordAuditAction.CREATE, null, snapshot(saved));
        log.info("Test result created id={}, recordId={}", saved.getTestResultId(), record.getRecordId());
        return toResponse(saved);
    }

    // -------------------------------------------------------------------- read

    @Transactional(readOnly = true)
    public PageResponse<TestResultResponse> getPage(PageRequest request) {
        Map<String, String> filters = request.getFilters() != null
                ? request.getFilters() : Collections.emptyMap();

        String statusValue = filters.get("status");
        TestStatus status = null;
        if (statusValue != null && !statusValue.isBlank() && !"All".equalsIgnoreCase(statusValue)) {
            try {
                status = TestStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ex) {
                throw new AppException(ErrorCode.INVALID_TEST_STATUS);
            }
        }
        UUID recordId = parseUuid(filters.get("medicalRecordId"));
        UUID patientId = parseUuid(filters.get("patientId"));
        String testType = filters.get("testType");
        LocalDate fromDate = parseDate(filters.get("fromDate"));
        LocalDate toDate = parseDate(filters.get("toDate"));
        String keyword = request.getSearch() == null || request.getSearch().isBlank()
                ? null : request.getSearch().trim().toLowerCase(Locale.ROOT);

        // A doctor is scoped to the medical records they are responsible for.
        final UUID doctorScope = accessService.isAdmin() ? null : accessService.currentUserId();

        final TestStatus statusFilter = status;
        final UUID recordFilter = recordId;
        final UUID patientFilter = patientId;
        final String typeFilter = testType == null || testType.isBlank() || "All".equalsIgnoreCase(testType)
                ? null : testType.trim();

        Specification<TestResult> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Object, Object> record = root.join("medicalRecord", JoinType.INNER);
            if (statusFilter != null) {
                predicates.add(cb.equal(root.get("status"), statusFilter));
            }
            if (recordFilter != null) {
                predicates.add(cb.equal(record.get("recordId"), recordFilter));
            }
            if (typeFilter != null) {
                predicates.add(cb.equal(cb.upper(root.get("testType")), typeFilter.toUpperCase(Locale.ROOT)));
            }
            if (doctorScope != null) {
                predicates.add(cb.equal(record.join("doctor", JoinType.LEFT).get("userId"), doctorScope));
            }
            if (patientFilter != null) {
                predicates.add(cb.equal(record.join("patient", JoinType.LEFT).get("userId"), patientFilter));
            }
            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("testDate"), fromDate.atStartOfDay()));
            }
            if (toDate != null) {
                predicates.add(cb.lessThan(root.get("testDate"), toDate.plusDays(1).atStartOfDay()));
            }
            if (keyword != null) {
                String pattern = "%" + keyword + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("testName")), pattern),
                        cb.like(cb.lower(root.get("interpretation")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort.Direction direction = "ASC".equals(request.getSortDirection())
                ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                request.getPage(), request.getSize(), Sort.by(direction, "testDate"));
        Page<TestResult> page = testResultRepository.findAll(specification, pageable);
        List<TestResultResponse> items = page.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return PageResponse.from(page, items);
    }

    @Transactional(readOnly = true)
    public TestResultResponse getById(UUID testResultId) {
        TestResult result = requireResult(testResultId);
        accessService.requireReadAccess(result.getMedicalRecord());
        return toResponse(result);
    }

    @Transactional(readOnly = true)
    public List<TestResultResponse> getByRecord(UUID recordId, boolean patientAccess) {
        MedicalRecord record = medicalRecordService.requireRecord(recordId);
        if (patientAccess) {
            accessService.requirePatientAccess(record);
        } else {
            accessService.requireReadAccess(record);
        }
        return testResultRepository.findAllByRecordWithItems(recordId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TestResultResponse> getMyRecordResults(UUID recordId) {
        return getByRecord(recordId, true);
    }

    @Transactional(readOnly = true)
    public List<ResultResponse> getResultByMedicalRecordId(UUID medicalRecordId) {
        MedicalRecord record = medicalRecordService.requireRecord(medicalRecordId);
        if (accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)) {
            accessService.requirePatientAccess(record);
        } else {
            accessService.requireReadAccess(record);
        }
        return testResultRepository.findAllByRecordWithItems(medicalRecordId).stream()
                .map(this::toResultResponse)
                .collect(Collectors.toList());
    }

    // ------------------------------------------------------------------ update

    @Transactional
    public TestResultResponse update(UUID testResultId, TestResultUpdateRequest request) {
        TestResult result = requireResult(testResultId);
        accessService.requireManageAccess(result);
        if (result.getMedicalRecord().getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        if (!EDITABLE.contains(result.getStatus())) {
            throw new AppException(TestStatus.VERIFIED == result.getStatus()
                    ? ErrorCode.TEST_RESULT_ALREADY_VERIFIED
                    : ErrorCode.TEST_RESULT_ALREADY_CANCELLED);
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new AppException(ErrorCode.TEST_RESULT_ITEM_REQUIRED);
        }

        String before = snapshot(result);
        if (request.getTestType() != null) {
            result.setTestType(request.getTestType());
        }
        if (request.getTestName() != null && !request.getTestName().isBlank()) {
            result.setTestName(request.getTestName());
        }
        if (request.getTestDate() != null) {
            result.setTestDate(request.getTestDate());
        }
        result.setInterpretation(request.getInterpretation());
        applyItems(result, request.getItems());
        applySummary(result);

        TestResult saved = testResultRepository.save(result);
        logAudit(saved, RecordAuditAction.UPDATE, request.getReason(), before);
        log.info("Test result updated id={}", testResultId);
        return toResponse(saved);
    }

    @Transactional
    public TestResultResponse verify(UUID testResultId) {
        TestResult result = requireResult(testResultId);
        accessService.requireManageAccess(result);
        if (result.getMedicalRecord().getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        if (result.getStatus() == TestStatus.VERIFIED) {
            throw new AppException(ErrorCode.TEST_RESULT_ALREADY_VERIFIED);
        }
        if (result.getStatus() == TestStatus.CANCELLED) {
            throw new AppException(ErrorCode.TEST_RESULT_ALREADY_CANCELLED);
        }
        String before = snapshot(result);
        result.setStatus(TestStatus.VERIFIED);
        result.setVerifiedAt(LocalDateTime.now());
        result.setVerifiedBy(accessService.currentUserId());
        TestResult saved = testResultRepository.save(result);
        logAudit(saved, RecordAuditAction.VERIFY, null, before);
        log.info("Test result verified id={}", testResultId);
        return toResponse(saved);
    }

    @Transactional
    public TestResultResponse cancel(UUID testResultId, CancelRequest request) {
        TestResult result = requireResult(testResultId);
        accessService.requireManageAccess(result);
        if (!CANCELLABLE.contains(result.getStatus())) {
            throw new AppException(ErrorCode.TEST_RESULT_ALREADY_CANCELLED);
        }
        requireReason(request);
        String reason = request.getReason().trim();
        String before = snapshot(result);
        result.setStatus(TestStatus.CANCELLED);
        result.setCancelledAt(LocalDateTime.now());
        result.setCancelledBy(accessService.currentUserId());
        result.setCancelReason(reason);
        TestResult saved = testResultRepository.save(result);
        logAudit(saved, RecordAuditAction.CANCEL, reason, before);
        log.info("Test result cancelled id={}", testResultId);
        return toResponse(saved);
    }

    // ----------------------------------------------------------------- helpers

    private TestResult requireResult(UUID testResultId) {
        return testResultRepository.findDetailById(testResultId)
                .orElseThrow(() -> new AppException(ErrorCode.TEST_RESULT_NOT_FOUND));
    }

    private void requireReason(CancelRequest request) {
        if (request == null || request.getReason() == null || request.getReason().isBlank()) {
            throw new AppException(ErrorCode.CANCEL_REASON_REQUIRED);
        }
    }

    private void applyItems(TestResult result, List<TestResultItemRequest> requests) {
        List<TestResultItem> items = new ArrayList<>();
        int order = 0;
        for (TestResultItemRequest request : requests) {
            items.add(TestResultItem.builder()
                    .name(request.getName())
                    .value(request.getValue())
                    .unit(request.getUnit())
                    .referenceRange(request.getReferenceRange())
                    .flag(request.getFlag())
                    .displayOrder(order++)
                    .build());
        }
        result.replaceItems(items);
    }

    /**
     * Keeps the legacy single value columns in sync with the item list so older clients
     * still receive meaningful values.
     */
    private void applySummary(TestResult result) {
        if (result.getItems() == null || result.getItems().isEmpty()) {
            return;
        }
        TestResultItem first = result.getItems().get(0);
        String summary = result.getItems().size() == 1
                ? first.getName() + ": " + nullSafe(first.getValue())
                : result.getItems().size() + " items recorded";
        result.setResult(summary);
        result.setUnit(first.getUnit());
        result.setNormalRange(first.getReferenceRange());
    }

    private String nullSafe(String value) {
        return value == null ? "-" : value;
    }

    private TestResultResponse toResponse(TestResult result) {
        TestResultResponse response = testResultMapper.toResponse(result);
        response.setItems(testResultMapper.toItemResponseList(
                result.getItems() == null ? List.of() : result.getItems()));
        response.setHistory(testResultMapper.toHistoryResponseList(
                testResultHistoryRepository.findByTestResultIdOrderByCreatedAtAsc(result.getTestResultId())));
        return response;
    }

    private ResultResponse toResultResponse(TestResult result) {
        ResultResponse response = testResultMapper.toResultResponse(result);
        response.setItems(testResultMapper.toItemResponseList(
                result.getItems() == null ? List.of() : result.getItems()));
        return response;
    }

    private void logAudit(TestResult result, RecordAuditAction action, String reason, Object snapshotSource) {
        testResultHistoryRepository.save(TestResultHistory.builder()
                .testResultId(result.getTestResultId())
                .action(action)
                .actorId(accessService.currentUserId())
                .reason(reason)
                .snapshotJson(snapshotSource instanceof String value ? value : snapshot((TestResult) snapshotSource))
                .build());
    }

    /** Plain-text snapshot: avoids lazy proxies and Jackson date modules entirely. */
    private String snapshot(TestResult result) {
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
}
