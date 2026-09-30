package com.example.HospitalBE.room.service;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.room.dto.request.CreateRoomRequest;
import com.example.HospitalBE.room.dto.request.UpdateRoomRequest;
import com.example.HospitalBE.room.dto.response.RoomResponse;
import com.example.HospitalBE.room.entity.Room;

import java.util.List;
import java.util.UUID;

public interface RoomService {
    ApiResponse<RoomResponse> createRoom(CreateRoomRequest request);
    ApiResponse<RoomResponse> updateRoom(UUID roomId, UpdateRoomRequest room);
    ApiResponse<Object> deleteRoom(UUID roomId);
    ApiResponse<RoomResponse> getRoomById(UUID roomId);
    ApiResponse<List<RoomResponse>> getAllRooms();
}
