package com.example.HospitalBE.medicalrecord.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceActionRequest;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceOrderRequest;
import com.example.HospitalBE.medicalrecord.dto.response.ServiceRequestResponse;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordServiceItem;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultItem;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import com.example.HospitalBE.medicalrecord.enums.TestStatus;
import com.example.HospitalBE.medicalrecord.repository.MedicalRecordRepository;
import com.example.HospitalBE.medicalrecord.repository.ServiceRequestRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultRepository;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.enums.RoomType;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.service.entity.Service;
import com.example.HospitalBE.service.repository.ServiceRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.example.HospitalBE.service.entity.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/**
 * Doctor orders a catalog service during a visit; service staff perform it.
 *
 * <p>The doctor's order is authoritative: there is no patient accept/decline step,
 * because the service is part of the treatment the doctor prescribed. The medical
 * record status lifecycle ({@code DRAFT -> CONFIRMED -> CANCELLED}) and the service
 * request lifecycle are independent.</p>
 */
@Slf4j
@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class ServiceRequestService {

    /** Statuses that still need work from service staff. */
    private static final List<ServiceRequestStatus> ACTIVE_STATUSES = List.of(
            ServiceRequestStatus.QUEUED,
            ServiceRequestStatus.IN_PROGRESS,
            ServiceRequestStatus.ON_HOLD);

    private final ServiceRequestRepository serviceRequestRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final ServiceRepository serviceRepository;
    private final RoomRepository roomRepository;
    private final TestResultRepository testResultRepository;
    private final UserRepository userRepository;
    private final MedicalRecordAccessService accessService;

    // ------------------------------------------------------------------- order

    /**
     * Replaces the service requests of a visit with the given ones. Used when the
     * record is created or updated while still a DRAFT.
     */
    @Transactional
    public List<MedicalRecordServiceItem> orderServices(MedicalRecord record,
                                                        List<ServiceOrderRequest> orders) {
        if (orders == null) {
            return List.of();
        }
        List<MedicalRecordServiceItem> created = new ArrayList<>();
        for (ServiceOrderRequest order : orders) {
            created.add(orderOne(record, order));
        }
        return created;
    }

    /**
     * Synchronizes the selected serviceIds on a DRAFT medical record without duplicating
     * already ordered/completed services, and cancels unperformed services that the doctor
     * unchecked.
     */
    @Transactional
    public List<MedicalRecordServiceItem> syncServices(MedicalRecord record, List<UUID> serviceIds) {
        if (serviceIds == null) {
            return List.of();
        }
        java.util.Set<UUID> desired = new java.util.LinkedHashSet<>();
        for (UUID id : serviceIds) {
            if (id != null) {
                desired.add(id);
            }
        }
        if (record.getServices() == null) {
            record.setServices(new ArrayList<>());
        }

        java.util.Set<UUID> existingActiveOrCompleted = new java.util.HashSet<>();
        for (MedicalRecordServiceItem item : record.getServices()) {
            if (item.getStatus() == ServiceRequestStatus.CANCELLED) {
                continue;
            }
            UUID itemServiceId = item.getService() != null ? item.getService().getServiceId() : null;
            if (itemServiceId == null || !desired.contains(itemServiceId)) {
                if (!item.getStatus().isFinal()) {
                    item.transitionTo(ServiceRequestStatus.CANCELLED);
                    item.setCancelReason("Removed by doctor during consultation");
                }
            } else {
                existingActiveOrCompleted.add(itemServiceId);
            }
        }

        List<MedicalRecordServiceItem> created = new ArrayList<>();
        for (UUID serviceId : desired) {
            if (!existingActiveOrCompleted.contains(serviceId)) {
                ServiceOrderRequest order = new ServiceOrderRequest();
                order.setServiceId(serviceId);
                created.add(orderOne(record, order));
            }
        }
        return created;
    }

    /** Order one more service on a record that is still editable. */
    @Transactional
    public ServiceRequestResponse order(UUID recordId, ServiceOrderRequest request) {
        MedicalRecord record = medicalRecordRepository.findDetailById(recordId)
                .orElseThrow(() -> new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND));
        accessService.requireManageAccess(record);
        if (record.getStatus() != MedicalRecordStatus.DRAFT) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_NOT_EDITABLE);
        }
        MedicalRecordServiceItem item = orderOne(record, request);
        medicalRecordRepository.save(record);
        log.info("Service ordered recordId={}, serviceId={}, requestId={}",
                recordId, request.getServiceId(), item.getRecordServiceId());
        return toResponse(item);
    }

    private MedicalRecordServiceItem orderOne(MedicalRecord record, ServiceOrderRequest request) {
        com.example.HospitalBE.service.entity.Service service = serviceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));
        if (Boolean.FALSE.equals(service.getIsActive())) {
            throw new AppException(ErrorCode.SERVICE_INACTIVE);
        }

        MedicalRecordServiceItem item = MedicalRecordServiceItem.builder()
                .medicalRecord(record)
                .service(service)
                .quantity(request.getQuantity() != null && request.getQuantity() > 0
                        ? request.getQuantity() : 1)
                .unitPrice(service.getPrice() != null ? service.getPrice() : BigDecimal.ZERO)
                .clinicalReason(request.getClinicalReason())
                .instructions(request.getInstructions())
                .status(ServiceRequestStatus.ORDERED)
                .build();

        // Try to place it in a room of the service's own department. When no room is
        // free the request stays ORDERED and an authorized user assigns one later.
        findAvailableRoom(service).ifPresent(room -> {
            item.setRoom(room);
            item.setStatus(ServiceRequestStatus.QUEUED);
            item.setAssignedAt(LocalDateTime.now());
        });

        if (record.getServices() == null) {
            record.setServices(new ArrayList<>());
        }
        record.getServices().add(item);
        return item;
    }

    private java.util.Optional<Room> findAvailableRoom(com.example.HospitalBE.service.entity.Service service) {
        if (service.getDepartment() == null) {
            return java.util.Optional.empty();
        }
        return roomRepository.findByDepartment_DepartmentId(service.getDepartment().getDepartmentId())
                .stream()
                .filter(room -> room.getStatus() == RoomStatus.ACTIVE)
                .filter(room -> room.getRoomType() != RoomType.CONSULTATION)
                .sorted(Comparator.comparing(Room::getRoomNumber,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .findFirst();
    }

    // -------------------------------------------------------------------- read

    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getByRecord(UUID recordId) {
        MedicalRecord record = medicalRecordRepository.findDetailById(recordId)
                .orElseThrow(() -> new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND));
        accessService.requireReadAccess(record);
        return serviceRequestRepository.findByRecordWithDetails(recordId).stream()
                .map(this::toResponse)
                .toList();
    }

    /** The patient's own view of the services ordered for their visit. */
    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getMyRecordServices(UUID recordId) {
        MedicalRecord record = medicalRecordRepository.findDetailById(recordId)
                .orElseThrow(() -> new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND));
        accessService.requirePatientAccess(record);
        return serviceRequestRepository.findByRecordWithDetails(recordId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServiceRequestResponse getById(UUID requestId) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        accessService.requireReadAccess(item.getMedicalRecord());
        return toResponse(item);
    }

    /** Work list for a room, ordered by the time the doctor ordered it. */
    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getRoomWork(UUID roomId) {
        return serviceRequestRepository.findRoomWork(roomId, ACTIVE_STATUSES).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getDepartmentWork(UUID departmentId) {
        return serviceRequestRepository.findDepartmentWork(departmentId, ACTIVE_STATUSES).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getUnassigned() {
        return serviceRequestRepository.findUnassigned().stream()
                .map(this::toResponse)
                .toList();
    }

    // ------------------------------------------------------------------ assign

    @Transactional
    public ServiceRequestResponse assignRoom(UUID requestId, UUID roomId) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        if (item.getStatus() != ServiceRequestStatus.ORDERED) {
            throw new AppException(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION);
        }
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));
        if (room.getStatus() != RoomStatus.ACTIVE) {
            throw new AppException(ErrorCode.ROOM_NOT_AVAILABLE);
        }
        if (room.getRoomType() == RoomType.CONSULTATION) {
            throw new AppException(ErrorCode.ROOM_NOT_AVAILABLE);
        }

        item.setRoom(room);
        item.setAssignedAt(LocalDateTime.now());
        item.transitionTo(ServiceRequestStatus.QUEUED);
        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} assigned to room {}", requestId, roomId);
        return toResponse(saved);
    }

    // -------------------------------------------------------------- lifecycle

    @Transactional
    public ServiceRequestResponse start(UUID requestId) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        transition(item, ServiceRequestStatus.IN_PROGRESS);
        item.setPerformedBy(accessService.currentUserId());
        if (item.getStartedAt() == null) {
            item.setStartedAt(LocalDateTime.now());
        }
        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} started by {}", requestId, item.getPerformedBy());
        return toResponse(saved);
    }

    /**
     * Completes the service. When the body carries test data a {@link TestResult} is
     * created and linked, reusing the existing test-result model instead of a new one.
     */
    @Transactional
    public ServiceRequestResponse complete(UUID requestId, ServiceActionRequest request) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        if (item.getStatus() != ServiceRequestStatus.IN_PROGRESS
                && item.getStatus() != ServiceRequestStatus.ON_HOLD) {
            throw new AppException(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION);
        }

        if (item.getStatus() == ServiceRequestStatus.ON_HOLD) {
            item.transitionTo(ServiceRequestStatus.IN_PROGRESS);
        }
        item.transitionTo(ServiceRequestStatus.COMPLETED);
        item.setCompletedAt(LocalDateTime.now());
        item.setPerformedBy(accessService.currentUserId());
        if (request != null && request.getCompletionNotes() != null) {
            item.setCompletionNotes(request.getCompletionNotes());
        }

        if (request != null && request.hasTestResult()) {
            TestResult result = createTestResult(item, request);
            item.setTestResultId(result.getTestResultId());
        }

        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} completed", requestId);
        return toResponse(saved);
    }

    /**
     * Direct confirmation by the responsible doctor (or admin) that the patient has
     * finished this service, advancing through any intermediate queue states safely.
     */
    @Transactional
    public ServiceRequestResponse confirmComplete(UUID requestId, ServiceActionRequest request) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        accessService.requireManageAccess(item.getMedicalRecord());
        if (item.getStatus().isFinal()) {
            throw new AppException(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION);
        }

        LocalDateTime now = LocalDateTime.now();
        if (item.getStatus() == ServiceRequestStatus.ORDERED) {
            if (item.getRoom() == null && item.getService() != null) {
                findAvailableRoom(item.getService()).ifPresent(room -> {
                    item.setRoom(room);
                    item.setAssignedAt(now);
                });
            }
            item.transitionTo(ServiceRequestStatus.QUEUED);
        }
        if (item.getStatus() == ServiceRequestStatus.ON_HOLD) {
            item.setHoldReason(null);
            item.transitionTo(ServiceRequestStatus.IN_PROGRESS);
        }
        if (item.getStatus() == ServiceRequestStatus.QUEUED) {
            item.transitionTo(ServiceRequestStatus.IN_PROGRESS);
        }
        if (item.getStartedAt() == null) {
            item.setStartedAt(now);
        }

        item.transitionTo(ServiceRequestStatus.COMPLETED);
        item.setCompletedAt(now);
        item.setPerformedBy(accessService.currentUserId());
        if (request != null && request.getCompletionNotes() != null && !request.getCompletionNotes().isBlank()) {
            item.setCompletionNotes(request.getCompletionNotes().trim());
        }

        if (request != null && request.hasTestResult()) {
            TestResult result = createTestResult(item, request);
            item.setTestResultId(result.getTestResultId());
        }

        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} confirmed completed by doctor {}", requestId, item.getPerformedBy());
        return toResponse(saved);
    }

    @Transactional
    public ServiceRequestResponse hold(UUID requestId, ServiceActionRequest request) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        transition(item, ServiceRequestStatus.ON_HOLD);
        item.setHoldReason(request != null && request.hasReason() ? request.getReason() : null);
        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} put on hold", requestId);
        return toResponse(saved);
    }

    @Transactional
    public ServiceRequestResponse resume(UUID requestId) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        transition(item, ServiceRequestStatus.QUEUED);
        item.setHoldReason(null);
        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} resumed", requestId);
        return toResponse(saved);
    }

    @Transactional
    public ServiceRequestResponse cancel(UUID requestId, ServiceActionRequest request) {
        MedicalRecordServiceItem item = requireRequest(requestId);
        if (request == null || !request.hasReason()) {
            throw new AppException(ErrorCode.CANCEL_REASON_REQUIRED);
        }
        transition(item, ServiceRequestStatus.CANCELLED);
        item.setCancelReason(request.getReason());
        MedicalRecordServiceItem saved = serviceRequestRepository.save(item);
        log.info("Service request {} cancelled: {}", requestId, request.getReason());
        return toResponse(saved);
    }

    // ----------------------------------------------------------------- helpers

    private void transition(MedicalRecordServiceItem item, ServiceRequestStatus target) {
        if (!item.getStatus().canTransitionTo(target)) {
            log.warn("Rejected service request transition {} -> {} (id={})",
                    item.getStatus(), target, item.getRecordServiceId());
            throw new AppException(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION);
        }
        item.transitionTo(target);
    }

    private MedicalRecordServiceItem requireRequest(UUID requestId) {
        return serviceRequestRepository.findDetailById(requestId)
                .orElseThrow(() -> new AppException(ErrorCode.SERVICE_REQUEST_NOT_FOUND));
    }

    private TestResult createTestResult(MedicalRecordServiceItem item, ServiceActionRequest request) {
        TestResult result = TestResult.builder()
                .medicalRecord(item.getMedicalRecord())
                .testType(request.getTestType())
                .testName(request.getTestName())
                .testDate(LocalDateTime.now())
                .interpretation(request.getInterpretation())
                .status(TestStatus.COMPLETED)
                .performedBy(accessService.currentUserId())
                .items(new ArrayList<>())
                .build();

        // A summary line so the result is never empty, even without detailed indicators.
        result.addItem(TestResultItem.builder()
                .name(item.getService().getServiceName())
                .value(item.getCompletionNotes() != null ? item.getCompletionNotes() : "Completed")
                .build());

        return testResultRepository.save(result);
    }

    private ServiceRequestResponse toResponse(MedicalRecordServiceItem item) {
        ServiceRequestResponse response = new ServiceRequestResponse();
        response.setRecordServiceId(item.getRecordServiceId());

        MedicalRecord record = item.getMedicalRecord();
        if (record != null) {
            response.setMedicalRecordId(record.getRecordId());
            response.setRecordCode(record.getRecordCode());
            if (record.getPatient() != null) {
                response.setPatientId(record.getPatient().getUserId());
                User user = record.getPatient().getUser();
                if (user != null) {
                    response.setPatientName(user.getFullName());
                    response.setPatientPhone(user.getPhone());
                    response.setPatientGender(user.getGender() != null ? user.getGender().name() : null);
                    response.setPatientDateOfBirth(
                            user.getDateOfBirth() != null ? user.getDateOfBirth().toString() : null);
                }
            }
            if (record.getAppointment() != null) {
                response.setAppointmentId(record.getAppointment().getAppointmentId());
            }
        }

        com.example.HospitalBE.service.entity.Service service = item.getService();
        if (service != null) {
            response.setServiceId(service.getServiceId());
            response.setServiceName(service.getServiceName());
            response.setServiceDescription(service.getDescription());
            response.setPrice(service.getPrice());
            if (service.getDepartment() != null) {
                response.setDepartmentId(service.getDepartment().getDepartmentId());
                response.setDepartmentName(service.getDepartment().getDepartmentName());
            }
        }

        response.setClinicalReason(item.getClinicalReason());
        response.setInstructions(item.getInstructions());
        response.setQuantity(item.getQuantity());
        response.setUnitPrice(item.getUnitPrice());
        if (item.getUnitPrice() != null) {
            response.setLineTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        response.setStatus(item.getStatus());

        Room room = item.getRoom();
        if (room != null) {
            response.setRoomId(room.getRoomId());
            response.setRoomName(room.getRoomName());
            response.setRoomNumber(room.getRoomNumber());
            response.setRoomFloor(room.getFloor());
        }
        response.setAssignedAt(item.getAssignedAt());

        response.setPerformedBy(item.getPerformedBy());
        if (item.getPerformedBy() != null) {
            response.setPerformedByName(userRepository.findById(item.getPerformedBy())
                    .map(User::getFullName)
                    .orElse(null));
        }
        response.setStartedAt(item.getStartedAt());
        response.setCompletedAt(item.getCompletedAt());
        response.setCompletionNotes(item.getCompletionNotes());
        response.setTestResultId(item.getTestResultId());
        response.setCancelReason(item.getCancelReason());
        response.setHoldReason(item.getHoldReason());
        response.setCreatedAt(item.getCreatedAt());
        response.setUpdatedAt(item.getUpdatedAt());
        response.setBillable(item.isBillable());

        if (item.getCreatedAt() != null && item.getStatus() == ServiceRequestStatus.QUEUED) {
            response.setWaitingMinutes(Duration.between(item.getCreatedAt(), LocalDateTime.now()).toMinutes());
        }
        return response;
    }
}
