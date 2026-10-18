package com.example.HospitalBE.schedule.generation.mapper;

import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ScheduleAssignmentMapper {
    @Mapping(target = "scheduleAssignmentId", source = "id")
    @Mapping(target = "scheduleGenerationId", source = "generation.id")
    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    @Mapping(target = "departmentName", source = "department.departmentName")
    @Mapping(target = "shiftName", source = "shift.shiftName")
    @Mapping(target = "roomName", source = "room.roomName")
    @Mapping(target = "workDate", source = "workDate")
    @Mapping(target = "workingMinutes", source = "workingMinutes")
    @Mapping(target = "overtime", source = "overtime")
    @Mapping(target = "type", source = "assignmentType")
    @Mapping(target = "status", source = "status")
    ScheduleAssignmentResponse toScheduleAssignmentResponse(ScheduleAssignment scheduleAssignment);

    List<ScheduleAssignmentResponse> toScheduleAssignmentResponseList(List<ScheduleAssignment> scheduleAssignments);
}
