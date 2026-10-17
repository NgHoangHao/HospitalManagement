package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.repository.InvoiceRepository;
import com.example.HospitalBE.utils.QRCodeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final QRCodeService qrCodeService;

    @Transactional(readOnly = true)
    public String generateInvoiceQRCode(UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));

        Long amount = invoice.getTotalAmount() != null ? invoice.getTotalAmount().longValue() : 0L;
        // VietQR quy định addInfo tối đa 25 ký tự, không dấu, không ký tự đặc biệt
        String addInfo = "HD " + invoiceId.toString().substring(0, 8);

        log.info("Tạo mã QR cho hóa đơn id={}, amount={}", invoiceId, amount);
        return qrCodeService.generateQRCodeDataUrl(amount, addInfo);
    }
}
