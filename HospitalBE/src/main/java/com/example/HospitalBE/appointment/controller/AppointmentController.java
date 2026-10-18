package com.example.HospitalBE.appointment.controller;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping("/slots/room/{roomId}")
    public ApiResponse<List<AppointmentSlot>> getSlotsByRoom(@PathVariable UUID roomId) {
        List<AppointmentSlot> slots = appointmentService.getSlotsByRoom(roomId);
        return ApiResponse.success(200, "Get slots by room successfully", slots);
    }

    @PostMapping("/slots/book")
    public ApiResponse<BookSlotResponse> bookSlot(@Valid @RequestBody BookSlotRequest request) {
        BookSlotResponse response = appointmentService.bookSlot(request);
        return ApiResponse.success(200, "Slot successfully secured; please complete payment within 5 minutes.", response);
    }

    @PostMapping("/slots/confirm-payment")
    public ApiResponse<AppointmentResponse> confirmPayment(@Valid @RequestBody ConfirmPaymentRequest request) {
        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(request);
        return ApiResponse.success(200, "Payment successful and appointment scheduled", response);
    }

    @PostMapping("/slots/release")
    public ApiResponse<Void> releaseSlot(@Valid @RequestBody BookSlotRequest request) {
        appointmentService.cancelOrReleaseSlot(request.getSlotId(), request.getPatientId());
        return ApiResponse.success(200, "The booking has been successfully cancelled.", null);
    }

    @PostMapping("/slots/generate")
    public ApiResponse<Void> generateSlots() {
        appointmentService.generateSlots();
        return ApiResponse.success(200, "Slots created successfully", null);
    }
}
