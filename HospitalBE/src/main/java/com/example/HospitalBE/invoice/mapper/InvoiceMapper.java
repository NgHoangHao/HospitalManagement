package com.example.HospitalBE.invoice.mapper;

import com.example.HospitalBE.invoice.dto.response.InvoiceDetailResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import com.example.HospitalBE.payment.dto.response.PaymentResponse;
import com.example.HospitalBE.payment.entity.Payment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface InvoiceMapper {

    @Mapping(target = "patientId", source = "patient.userId")
    @Mapping(target = "appointmentId", source = "appointment.appointmentId")
    @Mapping(target = "preferredPaymentMethod", source = "preferredPaymentMethod")
    @Mapping(target = "details", source = "details")
    @Mapping(target = "payments", source = "payments")
    InvoiceResponse toInvoiceResponse(Invoice invoice);

    List<InvoiceResponse> toInvoiceResponseList(List<Invoice> invoices);

    @Mapping(target = "isSuccess", expression = "java(payment.isSuccess() || (payment.getStatus() != null && \"SUCCESS\".equalsIgnoreCase(payment.getStatus().name())))")
    PaymentResponse toPaymentResponse(Payment payment);

    List<PaymentResponse> toPaymentResponseList(List<Payment> payments);

    @Mapping(target = "serviceId", source = "service.serviceId")
    @Mapping(target = "serviceName", source = "service.serviceName")
    InvoiceDetailResponse toInvoiceDetailResponse(InvoiceDetail invoiceDetail);

    List<InvoiceDetailResponse> toInvoiceDetailResponseList(List<InvoiceDetail> invoiceDetails);
}
