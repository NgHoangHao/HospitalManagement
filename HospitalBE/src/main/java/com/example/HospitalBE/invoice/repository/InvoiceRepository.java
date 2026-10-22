package com.example.HospitalBE.invoice.repository;

import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.status = :status AND i.createdAt >= :startOfDay AND i.createdAt < :endOfDay")
    long countByStatusAndCreatedAtBetween(
            @Param("status") InvoiceStatus status,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay
    );

    @Query("SELECT DISTINCT i FROM Invoice i " +
            "LEFT JOIN FETCH i.patient " +
            "LEFT JOIN FETCH i.details d " +
            "LEFT JOIN FETCH d.service " +
            "WHERE i.status = :status AND i.createdAt >= :startOfDay AND i.createdAt < :endOfDay")
    List<Invoice> findByStatusAndCreatedAtBetweenWithDetails(
            @Param("status") InvoiceStatus status,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay
    );
}
