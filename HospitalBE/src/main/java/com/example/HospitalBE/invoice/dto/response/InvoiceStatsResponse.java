package com.example.HospitalBE.invoice.dto.response;

import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** Aggregated figures for the cashier/admin revenue dashboard. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class InvoiceStatsResponse {
    private long totalInvoices;
    private long pendingInvoices;
    private long paidInvoices;
    private long cancelledInvoices;

    private BigDecimal totalBilled = BigDecimal.ZERO;
    private BigDecimal totalCollected = BigDecimal.ZERO;
    private BigDecimal totalOutstanding = BigDecimal.ZERO;

    /** Revenue for invoices paid today. */
    private BigDecimal collectedToday = BigDecimal.ZERO;

    private List<PaymentMethodBreakdown> paymentMethods = new ArrayList<>();
    private List<DailyCollectionPoint> dailyCollections = new ArrayList<>();
    private List<TrendingServiceItem> trendingServices = new ArrayList<>();

    @Data
    public static class PaymentMethodBreakdown {
        private String paymentMethod;
        private long count;
        private BigDecimal amount;
        private InvoiceStatus status;
    }

    @Data
    public static class DailyCollectionPoint {
        private String date;
        private BigDecimal amount = BigDecimal.ZERO;
    }

    @Data
    public static class TrendingServiceItem {
        private java.util.UUID serviceId;
        private String serviceName;
        private long count;
        private BigDecimal revenue = BigDecimal.ZERO;
    }
}
