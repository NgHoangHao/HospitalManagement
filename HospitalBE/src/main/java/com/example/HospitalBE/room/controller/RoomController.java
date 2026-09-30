package com.example.HospitalBE.room.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.room.dto.request.CreateRoomRequest;
import com.example.HospitalBE.room.dto.request.UpdateRoomRequest;
import com.example.HospitalBE.room.dto.response.RoomResponse;
import com.example.HospitalBE.room.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/rooms")
@RequiredArgsConstructor
public class RoomController {
    private final RoomService roomService;

    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<RoomResponse>>> getAllRooms(){
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomResponse>> getRoomById(@PathVariable("id") UUID roomId){
        return ResponseEntity.ok(roomService.getRoomById(roomId));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RoomResponse>> createRoom(@RequestBody CreateRoomRequest request){
        return ResponseEntity.ok(roomService.createRoom(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomResponse>> updateRoom(@PathVariable UUID roomId, @RequestBody UpdateRoomRequest request){
        return ResponseEntity.ok(roomService.updateRoom(roomId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteRoom(@PathVariable UUID roomId){
        return ResponseEntity.ok(roomService.deleteRoom(roomId));
    }
}
