package com.example.HospitalBE.appointment.scheduler;

import com.example.HospitalBE.appointment.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;


@RequiredArgsConstructor
public class AppointmentScheduler {

    private final AppointmentService appointmentService;

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void generateAppointment(){
        appointmentService.generateSlots();
    }

    @Scheduled(cron = "0 * * * * *", zone = "Asia/Ho_Chi_Minh")
    public void removeAppointmentFromRedis(){
        appointmentService.removeExpiredSlots();
    }
}
