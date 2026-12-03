package com.example.HospitalBE.schedule.generation.dto.response;

import java.util.List;

public record ScheduleGenerationDetailResponse(
        ScheduleGenerationResponse generation,
        List<ScheduleSummaryResponse> summaries,
        List<ScheduleViolationResponse> violations,
        List<ScheduleAssignmentResponse> assignments
) {}
