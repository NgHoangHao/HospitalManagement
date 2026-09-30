package com.example.HospitalBE.room.repository;

import com.example.HospitalBE.room.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RoomRepository extends JpaRepository<Room, UUID> {

    boolean existsByRoomNameOrRoomNumber(String roomName, String roomNumber);
}
