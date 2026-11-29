package com.example.HospitalBE.schedule.generation.dto.response;

import java.util.UUID;

public record ScheduleSummaryResponse(
        UUID id,
        UUID doctorId,
        String doctorName,
        String specialty,
        Integer targetMinutes,
        Integer assignedMinutes,
        Integer shortageMinutes,
        Integer roomAssignedMinutes,
        Integer hospitalDutyMinutes,
        Boolean targetFulfilled
) {}
