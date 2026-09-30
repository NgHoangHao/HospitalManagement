package com.example.HospitalBE.schedule.generation.dto.response;


import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record ScheduleGenerationResponse(
        UUID id,
        Integer year,
        Integer month,
        GenerationStatus status,
        LocalDateTime startedAt,
        LocalDateTime completedAt,
        Integer totalDoctors,
        Integer targetMinutes,
        Integer assignedMinutes,
        Integer shortageMinutes,
        String errorMessage
) {}
