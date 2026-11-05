package com.example.HospitalBE.invoice.mapper;

import com.example.HospitalBE.invoice.dto.response.InvoiceDetailResponse;
import com.example.HospitalBE.invoice.dto.response.InvoiceResponse;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface InvoiceMapper {

    @Mapping(target = "patientId", source = "patient.userId")
    @Mapping(target = "details", source = "details")
    InvoiceResponse toInvoiceResponse(Invoice invoice);

    List<InvoiceResponse> toInvoiceResponseList(List<Invoice> invoices);

    @Mapping(target = "serviceId", source = "service.serviceId")
    @Mapping(target = "serviceName", source = "service.serviceName")
    InvoiceDetailResponse toInvoiceDetailResponse(InvoiceDetail invoiceDetail);

    List<InvoiceDetailResponse> toInvoiceDetailResponseList(List<InvoiceDetail> invoiceDetails);
}
