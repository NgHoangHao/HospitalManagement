package com.example.HospitalBE.schedule.generation.mapper;

import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleSummaryResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleViolationResponse;
import com.example.HospitalBE.schedule.generation.entity.ScheduleGeneration;
import com.example.HospitalBE.schedule.generation.entity.ScheduleSummary;
import com.example.HospitalBE.schedule.generation.entity.ScheduleViolation;
import com.example.HospitalBE.schedule.solver.dto.DoctorCandidate;
import com.example.HospitalBE.schedule.solver.dto.RoomInput;
import com.example.HospitalBE.schedule.solver.dto.ShiftDefinition;
import com.example.HospitalBE.shift.entity.Shift;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ScheduleGenerationMapper {

    @Mapping(target = "shiftId", source = "shiftId")
    @Mapping(target = "code", source = "shiftCode")
    @Mapping(target = "startTime", source = "startTime")
    @Mapping(target = "endTime", source = "endTime")
    @Mapping(target = "durationMinutes", source = "durationMinutes")
    @Mapping(target = "overnight", source = "overnight")
    ShiftDefinition toShiftDefinition(Shift shift);

    List<ShiftDefinition> toShiftDefinitionList(List<Shift> shifts);

    @Mapping(target = "roomId", source = "roomId")
    @Mapping(target = "code", source = "roomNumber")
    @Mapping(target = "departmentId", source = "department.departmentId")
    @Mapping(target = "capacity", source = "capacity")
    @Mapping(target = "status", source = "status")
    RoomInput toRoomInput(Room room);

    List<RoomInput> toRoomInputList(List<Room> rooms);

    @Mapping(target = "id", source = "id")
    @Mapping(target = "departmentId", source = "department.departmentId")
    @Mapping(target = "departmentName", source = "department.departmentName")
    @Mapping(target = "year", source = "year")
    @Mapping(target = "month", source = "month")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "startedAt", source = "startedAt")
    @Mapping(target = "completedAt", source = "completedAt")
    @Mapping(target = "totalDoctors", source = "totalDoctors")
    @Mapping(target = "targetMinutes", source = "targetMinutes")
    @Mapping(target = "assignedMinutes", source = "assignedMinutes")
    @Mapping(target = "shortageMinutes", source = "shortageMinutes")
    @Mapping(target = "errorMessage", source = "errorMessage")
    ScheduleGenerationResponse toScheduleGenerationResponse(ScheduleGeneration generation);

    @Mapping(target = "id", source = "id")
    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    @Mapping(target = "specialty", source = "doctor.specialty")
    ScheduleSummaryResponse toScheduleSummaryResponse(ScheduleSummary summary);

    List<ScheduleSummaryResponse> toScheduleSummaryResponseList(List<ScheduleSummary> summaries);

    @Mapping(target = "id", source = "id")
    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    ScheduleViolationResponse toScheduleViolationResponse(ScheduleViolation violation);

    List<ScheduleViolationResponse> toScheduleViolationResponseList(List<ScheduleViolation> violations);
}
