package com.example.HospitalBE.schedule.generation.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.schedule.generation.entity.Schedule;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.repository.ScheduleRepository;
import com.example.HospitalBE.schedule.generation.service.ScheduleDoctorService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class ScheduleDoctorServiceImpl implements ScheduleDoctorService {
    private final ScheduleRepository scheduleRepository;

    public ScheduleDoctorServiceImpl(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    @Override
    public Void cancelScheduleDoctor(UUID scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_DOCTOR_NOT_FOUND)
        );

        schedule.setStatus(AssignmentStatus.CANCELLED);
        scheduleRepository.save(schedule);
        return null;
    }
}
