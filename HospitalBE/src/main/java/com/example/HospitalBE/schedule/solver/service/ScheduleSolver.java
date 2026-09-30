package com.example.HospitalBE.schedule.solver.service;

import com.example.HospitalBE.schedule.solver.dto.ScheduleSolverInput;
import com.example.HospitalBE.schedule.solver.dto.ScheduleSolverResult;

public interface ScheduleSolver {
    ScheduleSolverResult solve(ScheduleSolverInput input);
}
