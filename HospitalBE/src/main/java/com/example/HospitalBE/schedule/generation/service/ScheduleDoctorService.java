package com.example.HospitalBE.schedule.generation.service;

import java.util.UUID;

public interface ScheduleDoctorService {

    Void cancelScheduleDoctor(UUID scheduleId);
}
