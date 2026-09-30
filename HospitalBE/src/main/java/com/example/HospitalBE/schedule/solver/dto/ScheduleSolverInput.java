package com.example.HospitalBE.schedule.solver.dto;

import java.time.LocalDate;
import java.util.List;

public record ScheduleSolverInput(
        LocalDate startDate,
        LocalDate endDate,
        List<DoctorCandidate> doctors,
        List<ShiftDefinition> shifts,
        List<RoomInput> rooms
) {}
