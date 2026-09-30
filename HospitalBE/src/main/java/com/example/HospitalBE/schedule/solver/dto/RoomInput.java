package com.example.HospitalBE.schedule.solver.dto;

import com.example.HospitalBE.room.enums.RoomStatus;

import java.util.UUID;

public record RoomInput(
        UUID roomId,
        UUID departmentId,
        String code,
        int capacity,
        RoomStatus status
) {}
