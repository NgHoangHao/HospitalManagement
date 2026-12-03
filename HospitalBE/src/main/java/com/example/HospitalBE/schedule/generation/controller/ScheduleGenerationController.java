package com.example.HospitalBE.schedule.generation.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department_manager.service.CurrentDepartmentManagerService;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationDetailResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.service.ScheduleGenerationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedule-generation")
@RequiredArgsConstructor
public class ScheduleGenerationController {
    private final ScheduleGenerationService scheduleGenerationService;
    private final CurrentDepartmentManagerService currentDepartmentManagerService;

    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    @PostMapping()
    public ApiResponse<ScheduleGenerationResponse> generateSchedule(@Valid @RequestBody GenerateScheduleRequest request){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(
                HttpStatus.CREATED.value(),
                "Create schedule successfully",
                scheduleGenerationService.generateSchedule(request, scopeDepartmentId));
    }

    @PreAuthorize("hasAnyRole('DEPARTMENT_MANAGER', 'ADMIN')")
    @PostMapping("/{id}/publish")
    public ApiResponse<Void> publishSchedule(@PathVariable("id") UUID id){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(
                HttpStatus.CREATED.value(),
                "Schedule is published for doctors",
                scheduleGenerationService.acceptSchedule(id, scopeDepartmentId));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_MANAGER')")
    @GetMapping
    public ApiResponse<List<ScheduleGenerationResponse>> getAllSchedule(){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(
                HttpStatus.OK.value(),
                "Get all schedule successfully",
                scheduleGenerationService.getAllSchedule(scopeDepartmentId));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_MANAGER')")
    @GetMapping("/{id}")
    public ApiResponse<ScheduleGenerationDetailResponse> getScheduleById(@PathVariable("id") UUID id){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(
                HttpStatus.OK.value(),
                "Get schedule generation detail successfully",
                scheduleGenerationService.getScheduleGenerationDetail(id, scopeDepartmentId));
    }

    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    @PatchMapping("/{id}/cancel")
    public ApiResponse<Void> cancelSchedule(@PathVariable("id") UUID id){
        UUID scopeDepartmentId = currentDepartmentManagerService.findScopeDepartmentId();
        return ApiResponse.success(
                HttpStatus.OK.value(),
                "Cancel schedule successfully",
                scheduleGenerationService.cancelScheduleGeneration(id, scopeDepartmentId));
    }

}
