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
    public ResponseEntity<ApiResponse<List<AppointmentSlot>>> getSlotsByRoom(@PathVariable UUID roomId) {
        List<AppointmentSlot> slots = appointmentService.getSlotsByRoom(roomId);
        return ResponseEntity.ok(ApiResponse.success(200, "Lấy danh sách slots thành công", slots));
    }

    @PostMapping("/slots/book")
    public ResponseEntity<ApiResponse<BookSlotResponse>> bookSlot(@Valid @RequestBody BookSlotRequest request) {
        BookSlotResponse response = appointmentService.bookSlot(request);
        return ResponseEntity.ok(ApiResponse.success(200, "Khóa slot thành công, vui lòng thanh toán trong 5 phút", response));
    }

    @PostMapping("/slots/confirm-payment")
    public ResponseEntity<ApiResponse<AppointmentResponse>> confirmPayment(@Valid @RequestBody ConfirmPaymentRequest request) {
        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(request);
        return ResponseEntity.ok(ApiResponse.success(200, "Thanh toán thành công và đã tạo lịch hẹn", response));
    }

    @PostMapping("/slots/release")
    public ResponseEntity<ApiResponse<Void>> releaseSlot(@Valid @RequestBody BookSlotRequest request) {
        appointmentService.cancelOrReleaseSlot(request.getSlotId(), request.getPatientId());
        return ResponseEntity.ok(ApiResponse.success(200, "Hủy giữ slot thành công", null));
    }

    @PostMapping("/slots/generate")
    public ResponseEntity<ApiResponse<Void>> generateSlots() {
        appointmentService.generateSlots();
        return ResponseEntity.ok(ApiResponse.success(200, "Tạo slots thành công", null));
    }
}
