package com.example.HospitalBE.room.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.room.dto.request.CreateRoomRequest;
import com.example.HospitalBE.room.dto.request.UpdateRoomRequest;
import com.example.HospitalBE.room.dto.response.RoomResponse;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.mapper.RoomMapper;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.room.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RoomServiceImpl implements RoomService {
    private final RoomRepository roomRepository;
    private final DepartmentRepository departmentRepository;
    private final RoomMapper roomMapper;

    @Override
    @Transactional
    public ApiResponse<RoomResponse> createRoom(CreateRoomRequest request) {
        if(roomRepository.existsByRoomNameOrRoomNumber(
                request.roomName(), request.roomNumber()
        )){
            throw new AppException(ErrorCode.ROOM_NAME_OR_ROOM_NUMBER_ALREADY_EXISTED);
        }
        Department department = null;
        if(request.departmentId() != null){
            department = departmentRepository.findById(request.departmentId()).orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        }

        Room room = Room
                .builder()
                .roomName(request.roomName())
                .roomNumber(request.roomNumber())
                .floor(request.floor())
                .department(department)
                .capacity(request.capacity())
                .roomType(request.roomType())
                .status(request.status())
                .build();

        room = roomRepository.save(room);
        return ApiResponse.success(201, "Create room successfully", roomMapper.toResponse(room));
    }

    @Override
    @Transactional
    public ApiResponse<RoomResponse> updateRoom(UUID roomId, UpdateRoomRequest room) {
        Room roomEntity = roomRepository.findById(roomId).orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));

        Department department = null;
        if(room.departmentId() != null){
            department = departmentRepository.findById(room.departmentId()).orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
            roomEntity.setDepartment(department);
        }

        roomEntity.setRoomName(room.roomName());
        roomEntity.setRoomNumber(room.roomNumber());
        roomEntity.setFloor(room.floor());
        roomEntity.setCapacity(room.capacity());
        roomEntity.setRoomType(room.roomType());
        roomEntity.setStatus(room.status());
        roomEntity = roomRepository.save(roomEntity);

        return ApiResponse.success(200, "Update room successfully", roomMapper.toResponse(roomEntity));
    }

    @Override
    @Transactional
    public ApiResponse<Object> deleteRoom(UUID roomId) {
        roomRepository.deleteById(roomId);
        return ApiResponse.success(200, "Delete room successfully", null);
    }

    @Override
    public ApiResponse<RoomResponse> getRoomById(UUID roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));
        return ApiResponse.success(200, "Get room successfully", roomMapper.toResponse(room));
    }

    @Override
    public ApiResponse<List<RoomResponse>> getAllRooms() {
        List<Room> rooms = roomRepository.findAll();

        return ApiResponse.success(200, "Get all rooms successfully", roomMapper.toResponseList(rooms));
    }
}
