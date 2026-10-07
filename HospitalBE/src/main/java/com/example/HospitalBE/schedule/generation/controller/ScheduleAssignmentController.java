package com.example.HospitalBE.schedule.generation.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.schedule.generation.service.ScheduleDoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/schedule-assignment")
@RequiredArgsConstructor
public class ScheduleAssignmentController {

    private final ScheduleDoctorService scheduleDoctorService;

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteScheduleAssignment(@PathVariable("id") UUID id){
        return ApiResponse.success(HttpStatus.OK.value(), "Cancel schedule successfully", scheduleDoctorService.cancelScheduleDoctor(id));
    }
}
