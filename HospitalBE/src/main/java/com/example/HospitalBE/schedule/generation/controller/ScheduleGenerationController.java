package com.example.HospitalBE.schedule.generation.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.service.ScheduleGenerationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedules")
@RequiredArgsConstructor
public class ScheduleGenerationController {
    private final ScheduleGenerationService scheduleGenerationService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/generation")
    public ApiResponse<ScheduleGenerationResponse> generateSchedule(@RequestBody GenerateScheduleRequest request){
        return ApiResponse.success(HttpStatus.CREATED.value(), "Create schedule successfully", scheduleGenerationService.generateSchedule(request));
    }

    @PreAuthorize("hasRole('DEPARTMENT-MANAGER')")
    @PostMapping("/{id}/publish")
    public ApiResponse<Void> publishSchedule(@PathVariable("id") UUID id){
        return ApiResponse.success(HttpStatus.CREATED.value(), "Schedule is published for doctors", scheduleGenerationService.acceptSchedule(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ApiResponse<List<ScheduleGenerationResponse>> getAllSchedule(){
        return ApiResponse.success(HttpStatus.OK.value(), "Get all schedule successfully", scheduleGenerationService.getAllSchedule());
    }
}
