package com.example.HospitalBE.department.controller;

import com.example.HospitalBE.appointment.dto.response.DepartmentAppointmentResponse;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.dto.request.DepartmentRequest;
import com.example.HospitalBE.department.dto.response.DepartmentResponse;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.department.service.DepartmentService;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;
    private final AppointmentService appointmentService;
    private final DepartmentRepository departmentRepository;
    private final CurrentDepartmentManagerService currentDepartmentManagerService;

    /**
     * Patients that have appointments in the given department, one page at a time.
     *
     * <p>Each row is an appointment of the department, which carries the patient summary and
     * the doctor/room context the department-manager patient screen needs. A department
     * manager can only read its own department; an admin can read any department. Pass
     * {@code date} to restrict the result to a single day, and {@code page}/{@code size} to
     * page through the result (page is 1-based, size is capped at 100).</p>
     */
    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_MANAGER')")
    @GetMapping("/{id}/patients")
    public ApiResponse<PageResponse<DepartmentAppointmentResponse>> getDepartmentPatients(
            @PathVariable("id") UUID departmentId,
            @RequestParam(value = "date", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @ModelAttribute PageRequest pageRequest) {
        assertDepartmentAccess(departmentId);
        return ApiResponse.success(200, "Department patients fetched successfully",
                appointmentService.getAppointmentPageByDepartment(departmentId, date, pageRequest));
    }

    /**
     * Appointments of one patient inside the given department, newest first. The detail screen
     * uses this instead of paging through the whole department queue.
     */
    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_MANAGER')")
    @GetMapping("/{id}/patients/{patientId}")
    public ApiResponse<List<DepartmentAppointmentResponse>> getDepartmentPatient(
            @PathVariable("id") UUID departmentId,
            @PathVariable("patientId") UUID patientId) {
        assertDepartmentAccess(departmentId);
        return ApiResponse.success(200, "Department patient fetched successfully",
                appointmentService.getAppointmentsByDepartmentAndPatient(departmentId, patientId));
    }

    /**
     * Ensures the department exists and, for a department manager, that it is the department
     * bound to the caller.
     */
    private void assertDepartmentAccess(UUID departmentId) {
        if (!departmentRepository.existsById(departmentId)) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        UUID scopedDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        if (scopedDepartmentId != null && !scopedDepartmentId.equals(departmentId)) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
    }


    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getAllDepartments(){
        return ResponseEntity.ok(
          departmentService.getAllDepartments()
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getDepartmentById(@PathVariable("id") UUID departmentId){
        return ResponseEntity.ok(
          departmentService.getDepartmentById(departmentId)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Object>> createDepartment(@Valid @ModelAttribute DepartmentRequest request, @RequestPart(value = "image", required = false)MultipartFile image){
        return ResponseEntity.ok(
          departmentService.createDepartment(request)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Object>> updateDepartment(@PathVariable("id") UUID departmentId, @Valid @ModelAttribute DepartmentRequest request){
        return ResponseEntity.ok(
          departmentService.updateDepartment(departmentId, request)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteDepartment(@PathVariable("id") UUID departmentId){
        return ResponseEntity.ok(
          departmentService.deleteDepartment(departmentId)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> updateDepartmentStatus(@PathVariable("id") UUID departmentId, @RequestBody DepartmentStatus status){
        return ResponseEntity.ok(
          departmentService.updateDepartmentStatus(departmentId, status)
        );
    }
}
