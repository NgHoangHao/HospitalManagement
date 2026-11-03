package com.example.HospitalBE.payment.repository;

import com.example.HospitalBE.payment.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    boolean existsByTransactionId(String transactionId);

    long countByInvoiceInvoiceId(UUID invoiceId);
}
