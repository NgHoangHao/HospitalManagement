package com.example.HospitalBE.schedule.solver.dto;

import java.util.List;

public record ScheduleSolverResult(
        List<WorkingAssignment> assignments,
        List<DoctorWorkload> workloads,
        boolean feasible,
        String solverStatus,
        String errorMessage
) {}
