package com.example.HospitalBE.appointment.scheduler;

import com.example.HospitalBE.appointment.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AppointmentScheduler {

    private final AppointmentService appointmentService;

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void generateAppointment(){
        appointmentService.generateSlots();
    }

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void removeAppointmentFromRedis(){
        appointmentService.removeExpiredSlots();
    }

    // Quét mỗi 15 giây để hoàn trả slot về AVAILABLE nếu sau 5 phút chưa thanh toán
    @Scheduled(fixedDelay = 15000)
    public void checkAndReleaseExpiredLockedSlots() {
        appointmentService.releaseExpiredLockedSlots();
    }
}
