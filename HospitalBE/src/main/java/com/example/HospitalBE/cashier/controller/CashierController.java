package com.example.HospitalBE.cashier.controller;

import com.example.HospitalBE.cashier.dto.request.CashierCreateRequest;
import com.example.HospitalBE.cashier.service.CashierService;
import com.example.HospitalBE.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cashier")
@RequiredArgsConstructor
public class CashierController {

    private final CashierService cashierService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createCashier(@Valid @ModelAttribute CashierCreateRequest request) {
        cashierService.createCashier(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Cashier created successfully", null);
    }
}
