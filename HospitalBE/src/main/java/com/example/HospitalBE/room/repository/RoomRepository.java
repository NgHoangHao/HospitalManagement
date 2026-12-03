package com.example.HospitalBE.room.repository;

import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RoomRepository extends JpaRepository<Room, UUID> {

    boolean existsByRoomNameOrRoomNumber(String roomName, String roomNumber);

    List<Room> findByStatusAndDepartmentNotNull(RoomStatus status);

    List<Room> findByStatusAndDepartment_DepartmentId(RoomStatus status, UUID departmentId);

    List<Room> findByDepartment_DepartmentId(java.util.UUID departmentId);
}
