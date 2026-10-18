package com.example.HospitalBE.schedule.generation.service;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;

import java.util.List;
import java.util.UUID;

public interface ScheduleGenerationService {
    ScheduleGenerationResponse generateSchedule(GenerateScheduleRequest request);
    Void acceptSchedule(UUID scheduleId);
    Void cancelScheduleGeneration(UUID scheduleId);
    List<ScheduleGenerationResponse> getAllSchedule();
}
