package com.example.HospitalBE.invoice.controller;

import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.invoice.dto.request.CreateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.request.RecordPaymentRequest;
import com.example.HospitalBE.invoice.dto.request.UpdateInvoiceRequest;
import com.example.HospitalBE.invoice.dto.response.InvoiceDetailViewResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceStatsResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceSummaryResponse;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.example.HospitalBE.invoice.service.InvoicePaymentService;
import com.example.HospitalBE.invoice.service.InvoiceQueryService;
import com.example.HospitalBE.invoice.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final InvoiceQueryService invoiceQueryService;
    private final InvoicePaymentService invoicePaymentService;

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN')")
    @PostMapping
    public ApiResponse<InvoiceResponse> createInvoice(@Valid @RequestBody CreateInvoiceRequest request) {
        InvoiceResponse response = invoiceService.createInvoice(request);
        return ApiResponse.success(HttpStatus.CREATED.value(), "Invoice created successfully", response);
    }

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN')")
    @PostMapping("/page")
    public ApiResponse<PageResponse<InvoiceSummaryResponse>> getPage(@RequestBody PageRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Invoices fetched successfully",
                invoiceQueryService.getPage(request));
    }

    @PreAuthorize("hasRole('PATIENT')")
    @PostMapping("/page-by-patient")
    public ApiResponse<PageResponse<InvoiceResponse>> getListInvoiceByPatient(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody PageRequest request
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        PageResponse<InvoiceResponse> responses = invoiceService.getListInvoiceByPatient(request, patientId);
        return ApiResponse.success(HttpStatus.OK.value(), "Get list invoice successfully", responses);
    }

    /**
     * Revenue figures are staff data: the cashier dashboard and the admin reports use
     * this endpoint. A patient's own outstanding balance is served by
     * {@code GET /invoices/pending/total} instead.
     */
    @PreAuthorize("hasAnyRole('CASHIER','ADMIN')")
    @GetMapping("/stats")
    public ApiResponse<InvoiceStatsResponse> getStats() {
        return ApiResponse.success(HttpStatus.OK.value(), "Invoice statistics fetched successfully",
                invoiceQueryService.getStats());
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/pending/total")
    public ApiResponse<java.math.BigDecimal> getPendingGrandTotal(@AuthenticationPrincipal Jwt jwt) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        return ApiResponse.success(HttpStatus.OK.value(), "Pending invoices grand total fetched successfully",
                invoiceQueryService.getPendingGrandTotal(patientId));
    }

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN')")
    @GetMapping("/{invoiceId}")
    public ApiResponse<InvoiceDetailViewResponse> getInvoice(@PathVariable UUID invoiceId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Invoice fetched successfully",
                invoiceQueryService.getById(invoiceId));
    }

    /**
     * Confirms the cash payment a patient hands over at the counter. Only invoices
     * whose preferred method is CASH and that are waiting at the counter (or already
     * partially paid in cash) can be confirmed; the invoice is read from the path.
     */
    @PreAuthorize("hasRole('CASHIER')")
    @PutMapping("/{invoiceId}")
    public ApiResponse<InvoiceDetailViewResponse> updateInvoice(@PathVariable UUID invoiceId,
                                                                @Valid @RequestBody UpdateInvoiceRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Cash payment confirmed successfully",
                invoiceQueryService.update(invoiceId, request));
    }

    /**
     * The patient picks how to pay after closing the visit: BANK_TRANSFER keeps the
     * invoice payable by QR, CASH moves it to the cashier's collection list.
     */
    @PreAuthorize("hasRole('CASHIER')")
    @PostMapping("/{invoiceId}/payment-method")
    public ApiResponse<InvoiceDetailViewResponse> choosePaymentMethod(
            @PathVariable UUID invoiceId,
            @RequestBody java.util.Map<String, String> body) {
        return ApiResponse.success(HttpStatus.OK.value(), "Payment method selected successfully",
                invoiceQueryService.choosePaymentMethod(invoiceId, body.get("method")));
    }

    /**
     * Records a manual payment at the counter. Cashier confirms; admin may do it as well.
     */
    @PreAuthorize("hasRole('CASHIER')")
    @PostMapping("/{invoiceId}/payments")
    public ApiResponse<InvoiceDetailViewResponse> recordPayment(@PathVariable UUID invoiceId,
                                                                @Valid @RequestBody RecordPaymentRequest request) {
        return ApiResponse.success(HttpStatus.CREATED.value(), "Payment recorded successfully",
                invoiceQueryService.recordPayment(invoiceId, request));
    }

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN','PATIENT')")
    @PostMapping("/{invoiceId}/cancel")
    public ApiResponse<InvoiceDetailViewResponse> cancelInvoice(@PathVariable UUID invoiceId,
                                                                @RequestParam(required = false) String reason) {
        return ApiResponse.success(HttpStatus.OK.value(), "Invoice cancelled successfully",
                invoiceQueryService.cancel(invoiceId, reason));
    }

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN','PATIENT')")
    @GetMapping("/{invoiceId}/qr-code")
    public ApiResponse<String> getInvoiceQRCode(@PathVariable UUID invoiceId) {
        String qrDataUrl = invoiceService.generateInvoiceQRCode(invoiceId);
        return ApiResponse.success(HttpStatus.OK.value(), "Invoice QR code generated successfully", qrDataUrl);
    }

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN','PATIENT')")
    @GetMapping(value = "/{invoiceId}/payment-stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamInvoicePaymentStatus(@PathVariable UUID invoiceId) {
        return invoicePaymentService.subscribePaymentStatus(invoiceId);
    }

    @PreAuthorize("hasAnyRole('CASHIER','ADMIN','PATIENT')")
    @PostMapping("/{invoiceId}/confirm-payment")
    public ApiResponse<String> confirmInvoicePayment(@PathVariable UUID invoiceId) {
        InvoiceStatus status = invoicePaymentService.confirmPayment(invoiceId);
        return ApiResponse.success(HttpStatus.OK.value(), "Invoice payment status checked successfully", status.name());
    }
}
