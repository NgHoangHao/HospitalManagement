package com.example.HospitalBE.room.dto.request;

import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.enums.RoomType;
import jakarta.validation.constraints.NotBlank;

import java.util.UUID;

public record CreateRoomRequest (
        @NotBlank String roomName,
        @NotBlank String roomNumber,
        @NotBlank String description,
        @NotBlank String floor,
        UUID departmentId,
        @NotBlank RoomType roomType,
        RoomStatus status,
        @NotBlank Integer capacity
        ){
}
