package com.example.HospitalBE.appointment.controller;

import com.example.HospitalBE.appointment.dto.response.*;
import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final CurrentDepartmentManagerService currentDepartmentManagerService;

    @GetMapping("/slots")
    public ApiResponse<Map<String, List<SlotResponse>>> getSlots(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) UUID departmentId
    ) {
        if (departmentId == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        Map<String, List<SlotResponse>> slots = appointmentService.getSlotsByDepartmentAndDateRange(
                startDate, endDate, departmentId);
        return ApiResponse.success(200, "Get slots successfully", slots);
    }

    @GetMapping("/slots/doctors")
    public ApiResponse<List<DoctorResponse>> getDoctorsBySlot(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @RequestParam(required = false) UUID departmentId,
            @RequestParam(required = false) UUID departmentID
    ) {
        UUID targetDeptId = departmentId != null ? departmentId : departmentID;
        if (targetDeptId == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        List<DoctorResponse> doctors = appointmentService.getDoctorsBySlot(startTime, endTime, targetDeptId);
        return ApiResponse.success(200, "Get doctors by slot successfully", doctors);
    }

    @GetMapping("/{slotId}")
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN','CASHIER','DEPARTMENT_MANAGER')")
    public ApiResponse<AppointmentDetailResponse> getAppointmentByID(
            @PathVariable("slotId") String slotId,
            @AuthenticationPrincipal Jwt jwt,
            org.springframework.security.core.Authentication authentication
    ) {
        UUID callerId = jwt != null && jwt.getClaimAsString("userId") != null
                ? UUID.fromString(jwt.getClaimAsString("userId"))
                : null;
        AppointmentDetailResponse response = appointmentService.getAppointmentBySlotId(slotId, callerId, !isStaff(authentication));
        return ApiResponse.success(200, "Get appointment successfully", response);
    }

    @GetMapping("/{slotId}/is-booked")
    public ApiResponse<Boolean> isBooked(@PathVariable("slotId") String slotId) {
        boolean isBooked = appointmentService.isBooked(slotId);
        return ApiResponse.success(200, "Check appointment booking status successfully", isBooked);
    }

    @GetMapping(value = "/{slotId}/payment-stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @PreAuthorize("hasRole('PATIENT')")
    public SseEmitter streamPaymentStatus(@PathVariable("slotId") String slotId) {
        return appointmentService.subscribePaymentStatus(slotId);
    }

    @PostMapping("/slots/book")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<BookSlotResponse> bookSlot(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody BookSlotRequest request
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        BookSlotResponse response = appointmentService.bookSlot(request,patientId);
        return ApiResponse.success(200, "Slot successfully secured; please complete payment within 5 minutes.", response);
    }

    @PostMapping("/cancel/{slotId}")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<BookSlotResponse> cancelSlot(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID slotId
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        appointmentService.cancelSlot(slotId,patientId);
        return ApiResponse.success(200, "Cancel appointment successfully but the payment is not returned.", null);
    }

    @PostMapping("/slots/confirm-payment")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<AppointmentResponse> confirmPayment(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ConfirmPaymentRequest request
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(request, patientId);
        return ApiResponse.success(200, "Payment successful and appointment scheduled", response);
    }

    @GetMapping("/department")
    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    public ApiResponse<List<DepartmentAppointmentResponse>> getDepartmentAppointments(
            @RequestParam(value = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        UUID departmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(200, "Department appointments fetched successfully",
                appointmentService.getAppointmentsByDepartment(departmentId, date));
    }

    @GetMapping("/today/latest")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<TodayAppointmentResponse> getTodayLatestAppointment(@AuthenticationPrincipal Jwt jwt) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        TodayAppointmentResponse response = appointmentService.getTodayAppointmentSummary(patientId);
        return ApiResponse.success(200, "Get today appointment summary successfully", response);
    }

    @PostMapping("/page")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','CASHIER','DEPARTMENT_MANAGER')")
    public ApiResponse<PageResponse<AppointmentResponse>> getListAppointment(
            @RequestBody PageRequest request
    ) {
        PageResponse<AppointmentResponse> responses = appointmentService.getListAppointment(request);
        return ApiResponse.success(200, "Get list appointment successfully", responses);
    }

    @PostMapping("/page-by-patient")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<PageResponse<AppointmentResponse>> getListAppointmentByPatient(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody PageRequest request
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        PageResponse<AppointmentResponse> responses = appointmentService.getListAppointmentByPatient(request, patientId);
        return ApiResponse.success(200, "Get list appointment successfully", responses);
    }

    @GetMapping("/detail/{id}")
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN','CASHIER','DEPARTMENT_MANAGER')")
    public ApiResponse<AppointmentDetailResponse> getAppointmentDetailById(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal Jwt jwt,
            org.springframework.security.core.Authentication authentication
    ) {
        UUID callerId = jwt != null && jwt.getClaimAsString("userId") != null
                ? UUID.fromString(jwt.getClaimAsString("userId"))
                : null;
        AppointmentDetailResponse response = appointmentService.getAppointmentById(id, callerId, !isStaff(authentication));
        return ApiResponse.success(200, "Get appointment detail successfully", response);
    }

    private boolean isStaff(org.springframework.security.core.Authentication authentication) {
        if (authentication == null) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .map(org.springframework.security.core.GrantedAuthority::getAuthority)
                .anyMatch(auth -> "ROLE_ADMIN".equals(auth)
                        || "ROLE_DOCTOR".equals(auth)
                        || "ROLE_CASHIER".equals(auth)
                        || "ROLE_DEPARTMENT_MANAGER".equals(auth));
    }

    /**
     * Closes a visit the doctor already completed. The patient closes their own visit;
     * a cashier may close it for them. CLOSED is final and is recorded with its actor.
     */
    @PostMapping("/{appointmentId}/confirm-closure")
    @PreAuthorize("hasAnyRole('PATIENT','CASHIER')")
    public ApiResponse<AppointmentDetailResponse> confirmClosure(
            @PathVariable UUID appointmentId,
            @AuthenticationPrincipal Jwt jwt,
            org.springframework.security.core.Authentication authentication
    ) {
        UUID actorId = UUID.fromString(jwt.getClaimAsString("userId"));
        boolean isCashier = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_CASHIER".equals(a.getAuthority()));
        AppointmentDetailResponse response = appointmentService.confirmClosure(appointmentId, actorId, isCashier);
        return ApiResponse.success(200, "Visit closed successfully", response);
    }

}

