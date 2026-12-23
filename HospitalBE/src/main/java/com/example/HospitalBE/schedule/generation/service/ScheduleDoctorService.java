package com.example.HospitalBE.schedule.generation.service;

import com.example.HospitalBE.schedule.generation.dto.request.CreateDoctorScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ScheduleDoctorService {

    ScheduleAssignmentResponse createScheduleDoctor(CreateDoctorScheduleRequest request, UUID scopeDepartmentId);

    default ScheduleAssignmentResponse createScheduleDoctor(CreateDoctorScheduleRequest request) {
        return createScheduleDoctor(request, null);
    }

    Void cancelScheduleDoctor(UUID scheduleId, UUID scopeDepartmentId);

    default Void cancelScheduleDoctor(UUID scheduleId) {
        return cancelScheduleDoctor(scheduleId, null);
    }

    List<ScheduleAssignmentResponse> getAllScheduleDoctor(LocalDate workDate, UUID scopeDepartmentId);

    default List<ScheduleAssignmentResponse> getAllScheduleDoctor(LocalDate workDate) {
        return getAllScheduleDoctor(workDate, null);
    }

    List<ScheduleAssignmentResponse> getRoomSchedules(UUID roomId, LocalDate startDate, LocalDate endDate);

    List<ScheduleAssignmentResponse> getDepartmentSchedules(UUID departmentId, LocalDate startDate, LocalDate endDate);

    List<ScheduleAssignmentResponse> getHospitalDutySchedules(LocalDate startDate, LocalDate endDate, UUID departmentId);
}
