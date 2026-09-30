package com.example.HospitalBE.room.dto.response;

import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.enums.RoomType;

import java.util.UUID;

public record RoomResponse(
        UUID roomId,
        String roomName,
        String roomNumber,
        String floor,
        UUID departmentId,
        RoomType roomType,
        RoomStatus status,
        Integer capacity
) {
}
