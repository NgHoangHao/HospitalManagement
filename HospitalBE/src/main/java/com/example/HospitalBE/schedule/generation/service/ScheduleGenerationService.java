package com.example.HospitalBE.schedule.generation.service;

import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationDetailResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;

import java.util.List;
import java.util.UUID;

public interface ScheduleGenerationService {
    ScheduleGenerationResponse generateSchedule(GenerateScheduleRequest request, UUID scopeDepartmentId);

    default ScheduleGenerationResponse generateSchedule(GenerateScheduleRequest request) {
        return generateSchedule(request, null);
    }

    Void acceptSchedule(UUID scheduleId, UUID scopeDepartmentId);

    default Void acceptSchedule(UUID scheduleId) {
        return acceptSchedule(scheduleId, null);
    }

    Void cancelScheduleGeneration(UUID scheduleId, UUID scopeDepartmentId);

    default Void cancelScheduleGeneration(UUID scheduleId) {
        return cancelScheduleGeneration(scheduleId, null);
    }

    List<ScheduleGenerationResponse> getAllSchedule(UUID scopeDepartmentId);

    default List<ScheduleGenerationResponse> getAllSchedule() {
        return getAllSchedule(null);
    }

    ScheduleGenerationDetailResponse getScheduleGenerationDetail(UUID scheduleId, UUID scopeDepartmentId);
}
