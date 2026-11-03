package com.example.HospitalBE.invoice.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import com.example.HospitalBE.service.entity.Service;
import com.example.HospitalBE.service.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Shared invoice arithmetic so creation, update and payment agree on the formulas:
 *   totalAmount = sum(unitPrice * quantity)
 *   grandTotal  = totalAmount - discountAmount + vat
 */
@org.springframework.stereotype.Component
@RequiredArgsConstructor
public class InvoiceServiceSupport {

    private final ServiceRepository serviceRepository;

    public List<InvoiceDetail> buildDetails(Invoice invoice, List<UUID> serviceIds) {
        List<InvoiceDetail> details = new ArrayList<>();
        for (UUID serviceId : serviceIds) {
            Service service = serviceRepository.findById(serviceId)
                    .orElseThrow(() -> new AppException(ErrorCode.SERVICE_NOT_FOUND));
            BigDecimal unitPrice = service.getPrice() != null ? service.getPrice() : BigDecimal.ZERO;
            details.add(InvoiceDetail.builder()
                    .invoice(invoice)
                    .service(service)
                    .unitPrice(unitPrice)
                    .quantity(1)
                    .lineTotal(unitPrice)
                    .build());
        }
        return details;
    }

    public BigDecimal totalOf(List<InvoiceDetail> details) {
        BigDecimal total = BigDecimal.ZERO;
        for (InvoiceDetail detail : details) {
            BigDecimal line = detail.getUnitPrice() != null ? detail.getUnitPrice() : BigDecimal.ZERO;
            if (detail.getQuantity() > 1) {
                line = line.multiply(BigDecimal.valueOf(detail.getQuantity()));
            }
            detail.setLineTotal(line);
            total = total.add(line);
        }
        return total;
    }

    public void applyDiscountAndVat(Invoice invoice, BigDecimal discount, BigDecimal vat) {
        BigDecimal safeDiscount = discount != null ? discount : BigDecimal.ZERO;
        BigDecimal safeVat = vat != null ? vat : BigDecimal.ZERO;
        BigDecimal total = invoice.getTotalAmount() != null ? invoice.getTotalAmount() : BigDecimal.ZERO;

        if (safeDiscount.compareTo(total) > 0) {
            throw new AppException(ErrorCode.INVOICE_PAYMENT_AMOUNT_INVALID);
        }

        invoice.setDiscountAmount(safeDiscount);
        invoice.setVat(safeVat);
        invoice.setGrandTotal(total.subtract(safeDiscount).add(safeVat));
    }

    /**
     * Recomputes an invoice, optionally replacing its service lines.
     * Used by the update endpoint to keep totals consistent with the stored lines.
     */
    public void recalculate(Invoice invoice, BigDecimal discount, BigDecimal vat,
                            List<UUID> serviceIds, List<InvoiceDetail> replacement) {
        List<InvoiceDetail> details;
        if (replacement != null) {
            details = replacement;
        } else if (serviceIds != null && !serviceIds.isEmpty()) {
            details = buildDetails(invoice, serviceIds);
        } else {
            details = invoice.getDetails() != null ? invoice.getDetails() : List.of();
        }

        if (replacement != null || (serviceIds != null && !serviceIds.isEmpty())) {
            if (invoice.getDetails() == null) {
                invoice.setDetails(new ArrayList<>());
            } else {
                invoice.getDetails().clear();
            }
            invoice.getDetails().addAll(details);
        }

        invoice.setTotalAmount(totalOf(invoice.getDetails() != null ? invoice.getDetails() : List.of()));
        applyDiscountAndVat(invoice,
                discount != null ? discount : invoice.getDiscountAmount(),
                vat != null ? vat : invoice.getVat());
    }
}
