package com.example.HospitalBE.room.mapper;

import com.example.HospitalBE.room.dto.response.RoomResponse;
import com.example.HospitalBE.room.entity.Room;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface RoomMapper {
    @Mapping(target = "departmentId" , source = "department.departmentId")
    RoomResponse toResponse(Room room);

    List<RoomResponse> toResponseList(List<Room> rooms);

}
