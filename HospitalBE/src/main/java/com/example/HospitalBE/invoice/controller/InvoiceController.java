package com.example.HospitalBE.invoice.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.invoice.dto.request.CreateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @PostMapping
    public ApiResponse<InvoiceResponse> createInvoice(@Valid @RequestBody CreateInvoiceRequest request) {
        InvoiceResponse response = invoiceService.createInvoice(request);
        return ApiResponse.success(HttpStatus.CREATED.value(), "Invoice created successfully", response);
    }

    @GetMapping("/{invoiceId}/qr-code")
    public ApiResponse<String> getInvoiceQRCode(@PathVariable UUID invoiceId) {
        String qrDataUrl = invoiceService.generateInvoiceQRCode(invoiceId);
        return ApiResponse.success(HttpStatus.OK.value(), "Invoice QR code generated successfully", qrDataUrl);
    }

}
