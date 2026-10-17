package com.example.HospitalBE.invoice.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.invoice.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping("/{invoiceId}/qr-code")
    public ResponseEntity<ApiResponse<String>> getInvoiceQRCode(@PathVariable UUID invoiceId) {
        String qrDataUrl = invoiceService.generateInvoiceQRCode(invoiceId);
        return ResponseEntity.ok(ApiResponse.success(200, "Tạo mã QR thanh toán hóa đơn thành công", qrDataUrl));
    }
}
