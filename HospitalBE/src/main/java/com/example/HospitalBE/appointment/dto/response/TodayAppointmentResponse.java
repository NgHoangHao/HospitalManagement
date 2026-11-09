package com.example.HospitalBE.appointment.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TodayAppointmentResponse {

    /** Latest appointment (by start time) scheduled today; null when none is scheduled today. */
    private AppointmentResponse latestAppointment;

    /** Total number of appointments scheduled today. */
    private long totalToday;
}

