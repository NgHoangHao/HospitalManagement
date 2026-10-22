package com.example.HospitalBE.schedule.generation.service;

import com.example.HospitalBE.schedule.generation.dto.request.CreateDoctorScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ScheduleDoctorService {

    ScheduleAssignmentResponse createScheduleDoctor(CreateDoctorScheduleRequest request);
    Void cancelScheduleDoctor(UUID scheduleId);
    List<ScheduleAssignmentResponse> getAllScheduleDoctor(LocalDate workDate);
    List<ScheduleAssignmentResponse> getRoomSchedules(UUID roomId, LocalDate startDate, LocalDate endDate);

    List<ScheduleAssignmentResponse> getDepartmentSchedules(UUID departmentId, LocalDate startDate, LocalDate endDate);
}
