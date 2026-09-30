package com.example.HospitalBE.schedule.generation.service;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;

public interface ScheduleGenerationService {
    ApiResponse<ScheduleGenerationResponse> generateSchedule(GenerateScheduleRequest request);
}
