package com.example.HospitalBE.appointment.controller;

import com.example.HospitalBE.appointment.dto.response.SlotResponse;
import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppoinmentResponse;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.dto.response.DepartmentAppointmentResponse;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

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
    // private final UserRepository userRepository;
    // private final JwtUtil jwtUtil;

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
    public ApiResponse<AppoinmentResponse> getAppointmentByID(@PathVariable("slotId") String slotId) {
        AppoinmentResponse response = appointmentService.getAppointmentBySlotId(slotId);
        return ApiResponse.success(200, "Get appointment successfully", response);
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
        // The patient is taken from the token: a caller can only confirm its own reservation,
        // which keeps non-patient roles (e.g. DEPARTMENTMANAGER) from creating appointments.
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(request, patientId);
        return ApiResponse.success(200, "Payment successful and appointment scheduled", response);
    }

    /**
     * Read-only list of the current department manager's appointments.
     * Booking and payment are patient-only, so this is the only access a manager gets.
     *
     * @param date optional day filter (YYYY-MM-DD); when omitted every date is returned
     */
    @GetMapping("/department")
    @PreAuthorize("hasRole('DEPARTMENTMANAGER')")
    public ApiResponse<List<DepartmentAppointmentResponse>> getDepartmentAppointments(
            @RequestParam(value = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        UUID departmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(200, "Department appointments fetched successfully",
                appointmentService.getAppointmentsByDepartment(departmentId, date));
    }


}

