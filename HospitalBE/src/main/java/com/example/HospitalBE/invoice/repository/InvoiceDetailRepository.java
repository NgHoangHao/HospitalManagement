package com.example.HospitalBE.invoice.repository;

import com.example.HospitalBE.invoice.entity.InvoiceDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InvoiceDetailRepository extends JpaRepository<InvoiceDetail, UUID> {
    List<InvoiceDetail> findByInvoice_InvoiceId(UUID invoiceId);
}
