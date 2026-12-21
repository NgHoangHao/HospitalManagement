package com.example.HospitalBE.doctor.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import com.example.HospitalBE.doctor.dto.request.DoctorCreateRequest;
import com.example.HospitalBE.doctor.dto.request.DoctorUpdateRequest;
import com.example.HospitalBE.doctor.dto.response.DoctorResponse;
import com.example.HospitalBE.doctor.dto.response.DoctorPatientSummaryResponse;
import com.example.HospitalBE.doctor.dto.response.DoctorQueueItemResponse;
import com.example.HospitalBE.doctor.dto.response.DoctorScheduleResponse;
import com.example.HospitalBE.doctor.service.DoctorQueueService;
import com.example.HospitalBE.doctor.service.DoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private static final String ADMIN_OR_DEPARTMENT_MANAGER = "hasAnyRole('ADMIN','DEPARTMENT_MANAGER')";

    private final DoctorService doctorService;
    private final DoctorQueueService doctorQueueService;
    private final CurrentDepartmentManagerService currentDepartmentManagerService;

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createDoctor(@Valid @ModelAttribute DoctorCreateRequest request) {
        doctorService.createDoctor(request, currentDepartmentManagerService.findScopeDepartmentId());
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor created successfully", null);
    }

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @GetMapping
    public ApiResponse<List<DoctorResponse>> getAllDoctors() {
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorService.getAllDoctors(currentDepartmentManagerService.findScopeDepartmentId()));
    }

    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/queue")
    public ApiResponse<List<DoctorQueueItemResponse>> getMyQueue(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String status) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorQueueService.getQueue(jwt.getSubject(), targetDate, status));
    }

    @PreAuthorize("hasRole('DOCTOR')")
    @PostMapping("/queue/{appointmentId}/complete")
    public ApiResponse<DoctorQueueItemResponse> completeQueueTicket(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID appointmentId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Visit completed",
                doctorQueueService.completeAppointment(jwt.getSubject(), appointmentId));
    }

    /** Every visit of the logged-in doctor, newest first. */
    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/me/visits")
    public ApiResponse<List<DoctorQueueItemResponse>> getMyVisits(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String status) {
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorQueueService.getMyVisits(jwt.getSubject(), from, to, status));
    }

    /** Patients treated by the logged-in doctor, aggregated from their visits. */
    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/me/patients")
    public ApiResponse<List<DoctorPatientSummaryResponse>> getMyPatients(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) String search) {
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorQueueService.getMyPatients(jwt.getSubject(), search));
    }

    /** Current availability broadcast by the logged-in doctor. */
    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/me/status")
    public ApiResponse<String> getMyStatus(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorQueueService.getMyStatus(jwt.getSubject()));
    }

    /** Updates the availability broadcast by the logged-in doctor. */
    @PreAuthorize("hasRole('DOCTOR')")
    @PatchMapping("/me/status")
    public ApiResponse<String> updateMyStatus(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam String status) {
        return ApiResponse.success(HttpStatus.OK.value(), "Status updated",
                doctorQueueService.updateMyStatus(jwt.getSubject(), status));
    }

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @GetMapping("/{doctorId}")
    public ApiResponse<DoctorResponse> getDoctorById(@PathVariable UUID doctorId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorService.getDoctorById(doctorId, currentDepartmentManagerService.findScopeDepartmentId()));
    }

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @PutMapping(value = "/{doctorId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<DoctorResponse> updateDoctor(@PathVariable UUID doctorId, @Valid @ModelAttribute DoctorUpdateRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor updated successfully",
                doctorService.updateDoctor(doctorId, request, currentDepartmentManagerService.findScopeDepartmentId()));
    }

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @DeleteMapping("/{doctorId}")
    public ApiResponse<Void> deleteDoctor(@PathVariable UUID doctorId) {
        doctorService.deleteDoctor(doctorId, currentDepartmentManagerService.findScopeDepartmentId());
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor deactivated successfully", null);
    }

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @RequestMapping(value = "/{doctorId}/activate", method = {RequestMethod.PATCH, RequestMethod.PUT})
    public ApiResponse<Void> activateDoctor(@PathVariable UUID doctorId) {
        doctorService.activateDoctor(doctorId, currentDepartmentManagerService.findScopeDepartmentId());
        return ApiResponse.success(HttpStatus.OK.value(), "Doctor activated successfully", null);
    }

    @PreAuthorize("hasRole('DOCTOR')")
    @GetMapping("/schedule")
    public ApiResponse<List<DoctorScheduleResponse>> getDoctorSchedule(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        // Default to current month if not specified
        if (from == null) {
            from = YearMonth.now().atDay(1);
        }
        if (to == null) {
            to = YearMonth.now().atEndOfMonth();
        }
        String email = jwt.getSubject();
        return ApiResponse.success(HttpStatus.OK.value(), "Success",
                doctorService.getScheduleByDoctor(email, from, to));
    }

    @PreAuthorize(ADMIN_OR_DEPARTMENT_MANAGER)
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Object> importDoctors(@RequestParam("file") MultipartFile file) {
        List<String> errors = doctorService.importDoctorsFromExcel(
                file,
                currentDepartmentManagerService.findScopeDepartmentId()
        );
        if (!errors.isEmpty()) {
            return new ApiResponse<>(false, HttpStatus.BAD_REQUEST.value(), "Excel validation failed", errors, java.time.LocalDateTime.now());
        }
        return ApiResponse.success(HttpStatus.OK.value(), "Doctors imported successfully", null);
    }
}
