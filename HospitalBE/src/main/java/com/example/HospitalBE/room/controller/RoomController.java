package com.example.HospitalBE.room.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.room.dto.request.CreateRoomRequest;
import com.example.HospitalBE.room.dto.request.UpdateRoomRequest;
import com.example.HospitalBE.room.dto.response.RoomResponse;
import com.example.HospitalBE.room.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/rooms")
@RequiredArgsConstructor
public class RoomController {
    private final RoomService roomService;

    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'CASHIER', 'DEPARTMENT_MANAGER')")
    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<RoomResponse>>> getAllRooms(){
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'CASHIER', 'DEPARTMENT_MANAGER')")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomResponse>> getRoomById(@PathVariable("id") UUID roomId){
        return ResponseEntity.ok(roomService.getRoomById(roomId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<ApiResponse<RoomResponse>> createRoom(@RequestBody CreateRoomRequest request){
        return ResponseEntity.ok(roomService.createRoom(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomResponse>> updateRoom(@PathVariable UUID id, @RequestBody UpdateRoomRequest request){
        return ResponseEntity.ok(roomService.updateRoom(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{roomId}")
    public ResponseEntity<ApiResponse<Object>> deleteRoom(@PathVariable UUID roomId){
        return ResponseEntity.ok(roomService.deleteRoom(roomId));
    }
}
