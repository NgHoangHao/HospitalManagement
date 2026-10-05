package com.example.HospitalBE.schedule.generation.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.service.ScheduleGenerationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/schedule-generation")
@RequiredArgsConstructor
public class ScheduleGenerationController {
    private final ScheduleGenerationService scheduleGenerationService;

    @PostMapping
    public ResponseEntity<ApiResponse<ScheduleGenerationResponse>> generateSchedule(@RequestBody GenerateScheduleRequest request){
        return ResponseEntity.ok(scheduleGenerationService.generateSchedule(request));
    }
}
