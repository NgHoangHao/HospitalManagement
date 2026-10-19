package com.example.HospitalBE.appointment.controller;

import com.example.HospitalBE.appointment.dto.request.AppointmentSlot;
import com.example.HospitalBE.appointment.dto.request.BookSlotRequest;
import com.example.HospitalBE.appointment.dto.request.ConfirmPaymentRequest;
import com.example.HospitalBE.appointment.dto.response.AppointmentResponse;
import com.example.HospitalBE.appointment.dto.response.BookSlotResponse;
import com.example.HospitalBE.appointment.service.AppointmentService;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    @GetMapping("/slots/room/{roomId}")
    public ApiResponse<List<AppointmentSlot>> getSlotsByRoom(@PathVariable UUID roomId) {
        List<AppointmentSlot> slots = appointmentService.getSlotsByRoom(roomId);
        return ApiResponse.success(200, "Get slots by room successfully", slots);
    }

    @PostMapping("/slots/book")
    @PreAuthorize("hasRole('PATIENT')")
    public ApiResponse<BookSlotResponse> bookSlot(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody BookSlotRequest request
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        request.setPatientId(patientId);
        BookSlotResponse response = appointmentService.bookSlot(request);
        return ApiResponse.success(200, "Slot successfully secured; please complete payment within 5 minutes.", response);
    }

    @PostMapping("/slots/confirm-payment")
    public ApiResponse<AppointmentResponse> confirmPayment(@Valid @RequestBody ConfirmPaymentRequest request) {
        AppointmentResponse response = appointmentService.confirmPaymentAndCreateAppointment(request);
        return ApiResponse.success(200, "Payment successful and appointment scheduled", response);
    }
}

