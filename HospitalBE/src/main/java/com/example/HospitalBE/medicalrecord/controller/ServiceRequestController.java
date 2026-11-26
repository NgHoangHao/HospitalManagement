package com.example.HospitalBE.medicalrecord.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.medicalrecord.dto.request.AssignServiceRoomRequest;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceActionRequest;
import com.example.HospitalBE.medicalrecord.dto.request.ServiceOrderRequest;
import com.example.HospitalBE.medicalrecord.dto.response.ServiceRequestResponse;
import com.example.HospitalBE.medicalrecord.service.ServiceRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Services the doctor orders during a visit.
 *
 * <p>There is no patient accept/decline step: the doctor's order is authoritative
 * and the request goes straight to the room queue. Staff work each room's list in
 * the order the doctor ordered it, so no printed queue number is issued.</p>
 *
 * <p>Lifecycle: {@code ORDERED -> QUEUED -> IN_PROGRESS -> COMPLETED}, with
 * {@code ON_HOLD} as a temporary pause and {@code CANCELLED} as the other final state.</p>
 */
@RestController
@RequestMapping("/api/v1/service-requests")
@RequiredArgsConstructor
public class ServiceRequestController {

    private final ServiceRequestService serviceRequestService;

    // ------------------------------------------------------------------ doctor

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/record/{recordId}")
    public ApiResponse<ServiceRequestResponse> order(@PathVariable UUID recordId,
                                                     @Valid @RequestBody ServiceOrderRequest request) {
        return ApiResponse.success(HttpStatus.CREATED.value(), "Service ordered successfully",
                serviceRequestService.order(recordId, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/record/{recordId}")
    public ApiResponse<List<ServiceRequestResponse>> getByRecord(@PathVariable UUID recordId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service requests fetched successfully",
                serviceRequestService.getByRecord(recordId));
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my/record/{recordId}")
    public ApiResponse<List<ServiceRequestResponse>> getMyRecordServices(@PathVariable UUID recordId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service requests fetched successfully",
                serviceRequestService.getMyRecordServices(recordId));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','CASHIER','DEPARTMENT_MANAGER')")
    @GetMapping("/{id}")
    public ApiResponse<ServiceRequestResponse> getById(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service request fetched successfully",
                serviceRequestService.getById(id));
    }

    // ------------------------------------------------------------------- staff

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @GetMapping("/room/{roomId}/work")
    public ApiResponse<List<ServiceRequestResponse>> getRoomWork(@PathVariable UUID roomId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Room work list fetched successfully",
                serviceRequestService.getRoomWork(roomId));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @GetMapping("/department/{departmentId}/work")
    public ApiResponse<List<ServiceRequestResponse>> getDepartmentWork(@PathVariable UUID departmentId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Department work list fetched successfully",
                serviceRequestService.getDepartmentWork(departmentId));
    }

    @PreAuthorize("hasAnyRole('ADMIN','DEPARTMENT_MANAGER')")
    @GetMapping("/unassigned")
    public ApiResponse<List<ServiceRequestResponse>> getUnassigned() {
        return ApiResponse.success(HttpStatus.OK.value(), "Unassigned service requests fetched successfully",
                serviceRequestService.getUnassigned());
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @PostMapping("/{id}/assign")
    public ApiResponse<ServiceRequestResponse> assignRoom(@PathVariable UUID id,
                                                          @Valid @RequestBody AssignServiceRoomRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service request assigned successfully",
                serviceRequestService.assignRoom(id, request.getRoomId()));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/{id}/confirm-complete")
    public ApiResponse<ServiceRequestResponse> confirmComplete(@PathVariable UUID id,
                                                               @Valid @RequestBody(required = false) ServiceActionRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service confirmed completed successfully",
                serviceRequestService.confirmComplete(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @PostMapping("/{id}/start")
    public ApiResponse<ServiceRequestResponse> start(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service started successfully",
                serviceRequestService.start(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @PostMapping("/{id}/complete")
    public ApiResponse<ServiceRequestResponse> complete(@PathVariable UUID id,
                                                        @Valid @RequestBody(required = false) ServiceActionRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service completed successfully",
                serviceRequestService.complete(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @PostMapping("/{id}/hold")
    public ApiResponse<ServiceRequestResponse> hold(@PathVariable UUID id,
                                                    @RequestBody(required = false) ServiceActionRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service put on hold successfully",
                serviceRequestService.hold(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @PostMapping("/{id}/resume")
    public ApiResponse<ServiceRequestResponse> resume(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service resumed successfully",
                serviceRequestService.resume(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','DEPARTMENT_MANAGER')")
    @PostMapping("/{id}/cancel")
    public ApiResponse<ServiceRequestResponse> cancel(@PathVariable UUID id,
                                                      @Valid @RequestBody ServiceActionRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Service request cancelled successfully",
                serviceRequestService.cancel(id, request));
    }
}
