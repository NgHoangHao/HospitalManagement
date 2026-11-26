package com.example.HospitalBE.appointment.scheduler;

import com.example.HospitalBE.appointment.service.AppointmentReminderService;
import com.example.HospitalBE.appointment.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AppointmentScheduler {

    private final AppointmentService appointmentService;
    private final AppointmentReminderService appointmentReminderService;

   @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void generateAppointment(){
        appointmentService.generateSlots();
    }

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void removeAppointmentFromRedis(){
        appointmentService.removeExpiredSlots();
    }

    @Scheduled(fixedDelay = 15000)
    public void checkAndReleaseExpiredLockedSlots() {
        appointmentService.releaseExpiredLockedSlots();
    }

    @EventListener(ApplicationReadyEvent.class)
    public void remindAppointment(){
        appointmentReminderService.rebuildSchedule();
    }

    @EventListener(ApplicationReadyEvent.class)
    public void generateAppointmentOnStartup() {
        log.info("Application started, running initial appointment slot generation");
        generateAppointment();
    }
}
