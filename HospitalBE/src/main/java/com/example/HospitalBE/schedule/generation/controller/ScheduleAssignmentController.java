package com.example.HospitalBE.schedule.generation.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import com.example.HospitalBE.schedule.generation.dto.request.CreateDoctorScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;
import com.example.HospitalBE.schedule.generation.service.ScheduleDoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedule-assignment")
@RequiredArgsConstructor
public class ScheduleAssignmentController {

    private final ScheduleDoctorService scheduleDoctorService;
    private final CurrentDepartmentManagerService currentDepartmentManagerService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','DEPARTMENT_MANAGER')")
    public ApiResponse<List<ScheduleAssignmentResponse>> getAllScheduleAssignment(@RequestParam(value = "workDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate workDate){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(HttpStatus.OK.value(), "Get all schedule successfully", scheduleDoctorService.getAllScheduleDoctor(workDate, scopeDepartmentId));
    }

    /**
     * Returns the schedules of one room between two dates (inclusive).
     * Example: /api/v1/schedule-assignment/by-room?roomId=...&startDate=2026-10-19&endDate=2026-10-25
     */
    @GetMapping("/by-room")
    public ApiResponse<List<ScheduleAssignmentResponse>> getRoomSchedules(
            @RequestParam("roomId") UUID roomId,
            @RequestParam("startDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam("endDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return ApiResponse.success(
                HttpStatus.OK.value(),
                "Get room schedules successfully",
                scheduleDoctorService.getRoomSchedules(roomId, startDate, endDate)
        );
    }
    /**
     * Read-only schedules of the current department manager's department.
     * The department is resolved from the token: a manager cannot read another department's plan.
     * Example: /api/v1/schedule-assignment/department?startDate=2026-10-01&endDate=2026-10-31
     */
    @GetMapping("/department")
    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    public ApiResponse<List<ScheduleAssignmentResponse>> getDepartmentSchedules(
            @RequestParam("startDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam("endDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        UUID departmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(
                HttpStatus.OK.value(),
                "Get department schedules successfully",
                scheduleDoctorService.getDepartmentSchedules(departmentId, startDate, endDate)
        );
    }

    /**
     * Returns HOSPITAL_DUTY (unassigned room) schedules between two dates (inclusive).
     * Department managers are automatically restricted to their own department.
     */
    @GetMapping("/hospital-duty")
    @PreAuthorize("hasAnyRole('ADMIN','DEPARTMENT_MANAGER')")
    public ApiResponse<List<ScheduleAssignmentResponse>> getHospitalDutySchedules(
            @RequestParam("startDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam("endDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(value = "departmentId", required = false) UUID departmentId
    ) {
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        UUID effectiveDepartmentId = scopeDepartmentId != null ? scopeDepartmentId : departmentId;
        return ApiResponse.success(
                HttpStatus.OK.value(),
                "Get hospital duty schedules successfully",
                scheduleDoctorService.getHospitalDutySchedules(startDate, endDate, effectiveDepartmentId)
        );
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','DEPARTMENT_MANAGER')")
    public ApiResponse<ScheduleAssignmentResponse> createDoctorSchedule(@Valid @RequestBody CreateDoctorScheduleRequest request){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(HttpStatus.CREATED.value(), "Create schedule successfully", scheduleDoctorService.createScheduleDoctor(request, scopeDepartmentId));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DEPARTMENT_MANAGER')")
    public ApiResponse<Void> deleteScheduleAssignment(@PathVariable("id") UUID id){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(HttpStatus.OK.value(), "Cancel schedule successfully", scheduleDoctorService.cancelScheduleDoctor(id, scopeDepartmentId));
    }
}
