package com.example.HospitalBE.schedule.generation.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.schedule.generation.dto.request.CreateDoctorScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;
import com.example.HospitalBE.schedule.generation.service.ScheduleDoctorService;
import jakarta.persistence.Id;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedule-assignment")
@RequiredArgsConstructor
public class ScheduleAssignmentController {

    private final ScheduleDoctorService scheduleDoctorService;

    @GetMapping
    public ApiResponse<List<ScheduleAssignmentResponse>> getAllScheduleAssignment(@RequestParam(value = "workDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate workDate){
        return ApiResponse.success(HttpStatus.OK.value(), "Get all schedule successfully", scheduleDoctorService.getAllScheduleDoctor(workDate));
    }
    @PostMapping
    public ApiResponse<ScheduleAssignmentResponse> createDoctorSchedule(@Valid @RequestBody CreateDoctorScheduleRequest request){
        return ApiResponse.success(HttpStatus.CREATED.value(), "Create schedule successfully", scheduleDoctorService.createScheduleDoctor(request));
    }
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteScheduleAssignment(@PathVariable("id") UUID id){
        return ApiResponse.success(HttpStatus.OK.value(), "Cancel schedule successfully", scheduleDoctorService.cancelScheduleDoctor(id));
    }
}
