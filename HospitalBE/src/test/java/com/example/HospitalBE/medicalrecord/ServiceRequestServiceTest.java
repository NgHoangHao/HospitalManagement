package com.example.HospitalBE.medicalrecord;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceActionRequest;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceOrderRequest;
import com.example.HospitalBE.medicalrecord.dto.response.ServiceRequestResponse;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordServiceItem;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import com.example.HospitalBE.medicalrecord.repository.MedicalRecordRepository;
import com.example.HospitalBE.medicalrecord.repository.ServiceRequestRepository;
import com.example.HospitalBE.medicalrecord.repository.TestResultRepository;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordAccessService;
import com.example.HospitalBE.medicalrecord.service.ServiceRequestService;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.enums.RoomType;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.service.entity.Service;
import com.example.HospitalBE.service.repository.ServiceRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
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
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("ServiceRequestService")
class ServiceRequestServiceTest {

    @Mock private ServiceRequestRepository serviceRequestRepository;
    @Mock private MedicalRecordRepository medicalRecordRepository;
    @Mock private ServiceRepository serviceRepository;
    @Mock private RoomRepository roomRepository;
    @Mock private TestResultRepository testResultRepository;
    @Mock private UserRepository userRepository;
    @Mock private MedicalRecordAccessService accessService;

    @InjectMocks private ServiceRequestService serviceRequestService;

    private static final UUID RECORD_ID = UUID.randomUUID();
    private static final UUID SERVICE_ID = UUID.randomUUID();
    private static final UUID ROOM_ID = UUID.randomUUID();
    private static final UUID REQUEST_ID = UUID.randomUUID();
    private static final UUID DEPARTMENT_ID = UUID.randomUUID();
    private static final UUID STAFF_ID = UUID.randomUUID();

    private MedicalRecord record;
    private Service service;
    private Room room;

    @BeforeEach
    void setUp() {
        record = MedicalRecord.builder()
                .recordId(RECORD_ID)
                .recordCode("MR-2026-000009")
                .status(MedicalRecordStatus.DRAFT)
                .services(new ArrayList<>())
                .build();

        com.example.HospitalBE.department.entity.Department department =
                com.example.HospitalBE.department.entity.Department.builder()
                        .departmentId(DEPARTMENT_ID)
                        .departmentName("Cardiology")
                        .build();

        service = Service.builder()
                .serviceId(SERVICE_ID)
                .serviceName("Holter ECG 24h")
                .description("24 hour ECG monitoring")
                .price(new BigDecimal("850000.00"))
                .isActive(true)
                .department(department)
                .build();

        room = Room.builder()
                .roomId(ROOM_ID)
                .roomName("Lab 1")
                .roomNumber("L-01")
                .roomType(RoomType.LAB)
                .status(RoomStatus.ACTIVE)
                .department(department)
                .build();

        when(medicalRecordRepository.findDetailById(RECORD_ID)).thenReturn(Optional.of(record));
        when(serviceRepository.findById(SERVICE_ID)).thenReturn(Optional.of(service));
        when(roomRepository.findByDepartment_DepartmentId(DEPARTMENT_ID)).thenReturn(List.of(room));
        when(roomRepository.findById(ROOM_ID)).thenAnswer(invocation -> Optional.of(room));
        when(serviceRequestRepository.save(any(MedicalRecordServiceItem.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(accessService.currentUserId()).thenReturn(STAFF_ID);
        when(userRepository.findById(any())).thenReturn(Optional.of(
                User.builder().userId(STAFF_ID).fullName("Staff One").build()));
    }

    private ServiceOrderRequest orderRequest() {
        ServiceOrderRequest request = new ServiceOrderRequest();
        request.setServiceId(SERVICE_ID);
        request.setClinicalReason("Suspected arrhythmia");
        request.setInstructions("Fast for 4 hours");
        return request;
    }

    private MedicalRecordServiceItem persistedRequest(ServiceRequestStatus status) {
        MedicalRecordServiceItem item = MedicalRecordServiceItem.builder()
                .recordServiceId(REQUEST_ID)
                .medicalRecord(record)
                .service(service)
                .room(room)
                .quantity(1)
                .unitPrice(new BigDecimal("850000.00"))
                .status(status)
                .build();
        when(serviceRequestRepository.findDetailById(REQUEST_ID)).thenReturn(Optional.of(item));
        return item;
    }

    // ==================================================================== ORDER

    @Nested
    @DisplayName("Order")
    class Order {

        @Test
        @DisplayName("a service with a free room in its department goes straight to QUEUED")
        void queuedWhenRoomAvailable() {
            ServiceRequestResponse response = serviceRequestService.order(RECORD_ID, orderRequest());

            assertEquals(ServiceRequestStatus.QUEUED, response.getStatus());
            assertEquals(ROOM_ID, response.getRoomId());
            assertNotNull(response.getAssignedAt());
            assertEquals("Suspected arrhythmia", response.getClinicalReason());
        }

        @Test
        @DisplayName("the price is snapshotted at order time")
        void priceSnapshot() {
            ServiceRequestResponse response = serviceRequestService.order(RECORD_ID, orderRequest());

            assertEquals(new BigDecimal("850000.00"), response.getUnitPrice());
            assertEquals(new BigDecimal("850000.00"), response.getLineTotal());
        }

        @Test
        @DisplayName("with no free room the request stays ORDERED for later assignment")
        void orderedWhenNoRoom() {
            when(roomRepository.findByDepartment_DepartmentId(DEPARTMENT_ID)).thenReturn(List.of());

            ServiceRequestResponse response = serviceRequestService.order(RECORD_ID, orderRequest());

            assertEquals(ServiceRequestStatus.ORDERED, response.getStatus());
            assertNull(response.getRoomId());
        }

        @Test
        @DisplayName("a room that is INACTIVE or used for consultations is not auto-assigned")
        void skipsUnusableRooms() {
            Room inactive = Room.builder().roomId(UUID.randomUUID()).roomName("Old Lab")
                    .roomType(RoomType.LAB).status(RoomStatus.INACTIVE).build();
            Room consultation = Room.builder().roomId(UUID.randomUUID()).roomName("Consult 1")
                    .roomType(RoomType.CONSULTATION).status(RoomStatus.ACTIVE).build();
            when(roomRepository.findByDepartment_DepartmentId(DEPARTMENT_ID))
                    .thenReturn(List.of(inactive, consultation));

            ServiceRequestResponse response = serviceRequestService.order(RECORD_ID, orderRequest());

            assertEquals(ServiceRequestStatus.ORDERED, response.getStatus());
        }

        @Test
        @DisplayName("an inactive catalog service cannot be ordered")
        void inactiveServiceRejected() {
            service.setIsActive(false);
            when(serviceRepository.findById(SERVICE_ID)).thenReturn(Optional.of(service));

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.order(RECORD_ID, orderRequest()));
            assertEquals(ErrorCode.SERVICE_INACTIVE, ex.getErrorCode());
        }

        @Test
        void unknownServiceRejected() {
            when(serviceRepository.findById(SERVICE_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.order(RECORD_ID, orderRequest()));
            assertEquals(ErrorCode.SERVICE_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("a confirmed record no longer accepts new services")
        void confirmedRecordRejected() {
            record.setStatus(MedicalRecordStatus.CONFIRMED);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.order(RECORD_ID, orderRequest()));
            assertEquals(ErrorCode.MEDICAL_RECORD_NOT_EDITABLE, ex.getErrorCode());
        }

        @Test
        @DisplayName("ordering is limited to the responsible doctor")
        void foreignRecordDenied() {
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireManageAccess(record);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.order(RECORD_ID, orderRequest()));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
            verify(medicalRecordRepository, never()).save(any());
        }

        @Test
        @DisplayName("several services can be ordered on the same visit")
        void multipleOrders() {
            serviceRequestService.order(RECORD_ID, orderRequest());
            serviceRequestService.order(RECORD_ID, orderRequest());

            assertEquals(2, record.getServices().size());
        }
    }

    // =================================================================== ASSIGN

    @Nested
    @DisplayName("Assign room")
    class Assign {

        @Test
        void orderedBecomesQueued() {
            persistedRequest(ServiceRequestStatus.ORDERED);

            ServiceRequestResponse response = serviceRequestService.assignRoom(REQUEST_ID, ROOM_ID);

            assertEquals(ServiceRequestStatus.QUEUED, response.getStatus());
            assertNotNull(response.getAssignedAt());
        }

        @Test
        @DisplayName("an already queued request cannot be reassigned through this action")
        void onlyOrderedCanBeAssigned() {
            persistedRequest(ServiceRequestStatus.QUEUED);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.assignRoom(REQUEST_ID, ROOM_ID));
            assertEquals(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION, ex.getErrorCode());
        }

        @Test
        void unknownRoomRejected() {
            persistedRequest(ServiceRequestStatus.ORDERED);
            when(roomRepository.findById(ROOM_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.assignRoom(REQUEST_ID, ROOM_ID));
            assertEquals(ErrorCode.ROOM_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("a consultation room cannot host a service")
        void consultationRoomRejected() {
            persistedRequest(ServiceRequestStatus.ORDERED);
            room.setRoomType(RoomType.CONSULTATION);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.assignRoom(REQUEST_ID, ROOM_ID));
            assertEquals(ErrorCode.ROOM_NOT_AVAILABLE, ex.getErrorCode());
        }

        @Test
        void inactiveRoomRejected() {
            persistedRequest(ServiceRequestStatus.ORDERED);
            room.setStatus(RoomStatus.INACTIVE);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.assignRoom(REQUEST_ID, ROOM_ID));
            assertEquals(ErrorCode.ROOM_NOT_AVAILABLE, ex.getErrorCode());
        }
    }

    // ================================================================ LIFECYCLE

    @Nested
    @DisplayName("Perform")
    class Perform {

        @Test
        @DisplayName("start records the staff member and the start time")
        void start() {
            MedicalRecordServiceItem item = persistedRequest(ServiceRequestStatus.QUEUED);

            ServiceRequestResponse response = serviceRequestService.start(REQUEST_ID);

            assertEquals(ServiceRequestStatus.IN_PROGRESS, response.getStatus());
            assertEquals(STAFF_ID, response.getPerformedBy());
            assertEquals("Staff One", response.getPerformedByName());
            assertNotNull(response.getStartedAt());
            assertNotNull(item.getStartedAt());
        }

        @Test
        @DisplayName("a queued request cannot be completed directly")
        void cannotCompleteWithoutStart() {
            persistedRequest(ServiceRequestStatus.QUEUED);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.complete(REQUEST_ID, null));
            assertEquals(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION, ex.getErrorCode());
        }

        @Test
        @DisplayName("completing stores notes, completion time and makes the request billable")
        void complete() {
            persistedRequest(ServiceRequestStatus.IN_PROGRESS);

            ServiceActionRequest request = new ServiceActionRequest();
            request.setCompletionNotes("3 episodes of paroxysmal tachycardia");

            ServiceRequestResponse response = serviceRequestService.complete(REQUEST_ID, request);

            assertEquals(ServiceRequestStatus.COMPLETED, response.getStatus());
            assertEquals("3 episodes of paroxysmal tachycardia", response.getCompletionNotes());
            assertNotNull(response.getCompletedAt());
            assertTrue(response.isBillable());
        }

        @Test
        @DisplayName("a completed request cannot be completed twice")
        void completeTwiceRejected() {
            persistedRequest(ServiceRequestStatus.COMPLETED);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.complete(REQUEST_ID, null));
            assertEquals(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION, ex.getErrorCode());
        }

        @Test
        @DisplayName("hold and resume keep the request workable")
        void holdAndResume() {
            persistedRequest(ServiceRequestStatus.QUEUED);

            ServiceActionRequest hold = new ServiceActionRequest();
            hold.setReason("Patient needs the restroom");

            ServiceRequestResponse held = serviceRequestService.hold(REQUEST_ID, hold);
            assertEquals(ServiceRequestStatus.ON_HOLD, held.getStatus());
            assertEquals("Patient needs the restroom", held.getHoldReason());

            ServiceRequestResponse resumed = serviceRequestService.resume(REQUEST_ID);
            assertEquals(ServiceRequestStatus.QUEUED, resumed.getStatus());
            assertNull(resumed.getHoldReason());
        }

        @Test
        @DisplayName("a held request can be completed by resuming it internally")
        void completeFromHold() {
            persistedRequest(ServiceRequestStatus.ON_HOLD);

            ServiceRequestResponse response = serviceRequestService.complete(REQUEST_ID, null);

            assertEquals(ServiceRequestStatus.COMPLETED, response.getStatus());
        }

        @Test
        void cancelRequiresReason() {
            persistedRequest(ServiceRequestStatus.QUEUED);

            ServiceActionRequest request = new ServiceActionRequest();
            request.setReason("   ");

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.cancel(REQUEST_ID, request));
            assertEquals(ErrorCode.CANCEL_REASON_REQUIRED, ex.getErrorCode());
        }

        @Test
        void cancelFromQueued() {
            persistedRequest(ServiceRequestStatus.QUEUED);

            ServiceActionRequest request = new ServiceActionRequest();
            request.setReason("Patient refused");

            ServiceRequestResponse response = serviceRequestService.cancel(REQUEST_ID, request);

            assertEquals(ServiceRequestStatus.CANCELLED, response.getStatus());
            assertEquals("Patient refused", response.getCancelReason());
        }

        @Test
        @DisplayName("a completed service cannot be cancelled")
        void cancelCompletedRejected() {
            persistedRequest(ServiceRequestStatus.COMPLETED);

            ServiceActionRequest request = new ServiceActionRequest();
            request.setReason("Too late");

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.cancel(REQUEST_ID, request));
            assertEquals(ErrorCode.SERVICE_REQUEST_INVALID_TRANSITION, ex.getErrorCode());
        }

        @Test
        void unknownRequestRejected() {
            when(serviceRequestRepository.findDetailById(REQUEST_ID)).thenReturn(Optional.empty());

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.start(REQUEST_ID));
            assertEquals(ErrorCode.SERVICE_REQUEST_NOT_FOUND, ex.getErrorCode());
        }

        @Test
        @DisplayName("doctor can confirm-complete directly from ORDERED or QUEUED")
        void doctorConfirmCompleteFromOrderedAndQueued() {
            MedicalRecordServiceItem ordered = persistedRequest(ServiceRequestStatus.ORDERED);
            ordered.setRoom(null);

            ServiceActionRequest action = new ServiceActionRequest();
            action.setCompletionNotes("Patient finished ECG");

            ServiceRequestResponse response = serviceRequestService.confirmComplete(REQUEST_ID, action);

            assertEquals(ServiceRequestStatus.COMPLETED, response.getStatus());
            assertEquals("Patient finished ECG", response.getCompletionNotes());
            assertNotNull(response.getStartedAt());
            assertNotNull(response.getCompletedAt());
            assertTrue(response.isBillable());
        }

        @Test
        @DisplayName("foreign doctor cannot confirm-complete another doctor's service request")
        void doctorConfirmCompleteDeniedForOtherDoctor() {
            persistedRequest(ServiceRequestStatus.QUEUED);
            doThrow(new AppException(ErrorCode.RECORD_ACCESS_DENIED))
                    .when(accessService).requireManageAccess(record);

            AppException ex = assertThrows(AppException.class,
                    () -> serviceRequestService.confirmComplete(REQUEST_ID, null));
            assertEquals(ErrorCode.RECORD_ACCESS_DENIED, ex.getErrorCode());
        }

        @Test
        @DisplayName("syncServices avoids duplicates on repeated draft saves and cancels unchecked services")
        void syncServicesDeduplicatesAndCancelsRemoved() {
            UUID service2Id = UUID.randomUUID();
            Service service2 = Service.builder()
                    .serviceId(service2Id)
                    .serviceName("Chest X-Ray")
                    .price(new BigDecimal("250000.00"))
                    .isActive(true)
                    .build();
            when(serviceRepository.findById(service2Id)).thenReturn(Optional.of(service2));

            serviceRequestService.syncServices(record, List.of(SERVICE_ID, service2Id));
            assertEquals(2, record.getServices().size());

            // Saving draft again with the same two services must not duplicate rows.
            serviceRequestService.syncServices(record, List.of(SERVICE_ID, service2Id));
            assertEquals(2, record.getServices().size());

            // Unchecking service2 cancels it while keeping SERVICE_ID active.
            serviceRequestService.syncServices(record, List.of(SERVICE_ID));
            assertEquals(2, record.getServices().size());
            long activeCount = record.getServices().stream()
                    .filter(s -> s.getStatus() != ServiceRequestStatus.CANCELLED)
                    .count();
            assertEquals(1L, activeCount);
        }
    }
}
