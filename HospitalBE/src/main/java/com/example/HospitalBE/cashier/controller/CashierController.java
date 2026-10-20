package com.example.HospitalBE.cashier.controller;

import com.example.HospitalBE.cashier.dto.request.CashierCreateRequest;
import com.example.HospitalBE.cashier.dto.response.CashierResponse;
import com.example.HospitalBE.cashier.service.CashierService;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.example.HospitalBE.utils.ExcelHelper;

@RestController
@RequestMapping("/api/v1/cashier")
@RequiredArgsConstructor
public class CashierController {

    private final CashierService cashierService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createCashier(@Valid @ModelAttribute CashierCreateRequest request) {
        cashierService.createCashier(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Cashier created successfully", null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> importCashiers(@RequestParam("file") MultipartFile file) {
        if (!ExcelHelper.hasExcelFormat(file)) {
            return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Please upload an excel file!");
        }
        cashierService.importCashiers(file);
        return ApiResponse.success(HttpStatus.OK.value(), "Cashiers imported successfully", null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("get-page")
    public ApiResponse<PageResponse<CashierResponse>> getCashiers(@RequestBody PageRequest pageRequest) {
        PageResponse<CashierResponse> response = cashierService.getCashiers(pageRequest);
        return ApiResponse.success(HttpStatus.OK.value(), "Get cashiers successfully", response);
    }
}

