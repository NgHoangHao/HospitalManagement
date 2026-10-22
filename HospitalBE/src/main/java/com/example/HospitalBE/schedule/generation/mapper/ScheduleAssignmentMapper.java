package com.example.HospitalBE.schedule.generation.mapper;

import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleDoctorResponse;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.shift.entity.Shift;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Mapper(componentModel = "spring")
public interface ScheduleAssignmentMapper {

    @Mapping(target = "scheduleAssignmentId", source = "id")
    @Mapping(target = "doctorId", source = "doctor.userId")
    @Mapping(target = "doctorName", source = "doctor.user.fullName")
    @Mapping(target = "workingMinutes", source = "workingMinutes")
    @Mapping(target = "overtime", source = "overtime")
    @Mapping(target = "status", source = "status")
    ScheduleDoctorResponse toScheduleDoctorResponse(ScheduleAssignment scheduleAssignment);

    default ScheduleAssignmentResponse toScheduleAssignmentResponse(ScheduleAssignment scheduleAssignment) {
        if (scheduleAssignment == null) {
            return null;
        }
        return toRoomSchedule(List.of(scheduleAssignment));
    }

    /**
     * Groups assignments that share the same room, date, shift and department
     * into a single room schedule containing all doctors working in it.
     */
    default List<ScheduleAssignmentResponse> toScheduleAssignmentResponseList(List<ScheduleAssignment> scheduleAssignments) {
        if (scheduleAssignments == null || scheduleAssignments.isEmpty()) {
            return List.of();
        }

        Map<ScheduleGroupKey, List<ScheduleAssignment>> grouped = new LinkedHashMap<>();
        for (ScheduleAssignment assignment : scheduleAssignments) {
            grouped.computeIfAbsent(ScheduleGroupKey.from(assignment), key -> new ArrayList<>())
                    .add(assignment);
        }

        return grouped.values().stream()
                .map(this::toRoomSchedule)
                .toList();
    }

    private ScheduleAssignmentResponse toRoomSchedule(List<ScheduleAssignment> group) {
        ScheduleAssignment first = group.get(0);
        Room room = first.getRoom();
        Shift shift = first.getShift();

        AssignmentStatus status = group.stream()
                .map(ScheduleAssignment::getStatus)
                .filter(candidate -> candidate != AssignmentStatus.CANCELLED)
                .findFirst()
                .orElse(first.getStatus());

        List<ScheduleDoctorResponse> doctors = group.stream()
                .map(this::toScheduleDoctorResponse)
                .toList();

        return new ScheduleAssignmentResponse(
                room != null ? room.getRoomId() : null,
                room != null ? room.getRoomName() : null,
                shift != null ? shift.getShiftId() : null,
                shift != null ? shift.getShiftName() : null,
                first.getWorkDate(),
                shift != null ? shift.getStartTime() : null,
                shift != null ? shift.getEndTime() : null,
                first.getDepartment() != null ? first.getDepartment().getDepartmentName() : null,
                first.getAssignmentType(),
                status,
                doctors
        );
    }

    record ScheduleGroupKey(
            UUID roomId,
            LocalDate workDate,
            UUID shiftId,
            UUID departmentId
    ) {
        static ScheduleGroupKey from(ScheduleAssignment assignment) {
            return new ScheduleGroupKey(
                    assignment.getRoom() != null ? assignment.getRoom().getRoomId() : null,
                    assignment.getWorkDate(),
                    assignment.getShift() != null ? assignment.getShift().getShiftId() : null,
                    assignment.getDepartment() != null ? assignment.getDepartment().getDepartmentId() : null
            );
        }
    }
}
