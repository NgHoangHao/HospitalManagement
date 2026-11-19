package com.example.HospitalBE.invoice.repository;

import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.invoice.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, UUID>,
        JpaSpecificationExecutor<Invoice> {

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.status IN :statuses " +
            "AND UPPER(COALESCE(i.preferredPaymentMethod, '')) = 'BANK_TRANSFER' " +
            "AND i.createdAt >= :startOfDay AND i.createdAt < :endOfDay")
    long countPendingBankTransferInvoicesBetween(
            @Param("statuses") List<InvoiceStatus> statuses,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay
    );

    @Query("SELECT DISTINCT i FROM Invoice i " +
            "LEFT JOIN FETCH i.patient " +
            "LEFT JOIN FETCH i.appointment " +
            "LEFT JOIN FETCH i.details d " +
            "LEFT JOIN FETCH d.service " +
            "WHERE i.status IN :statuses " +
            "AND UPPER(COALESCE(i.preferredPaymentMethod, '')) = 'BANK_TRANSFER' " +
            "AND i.createdAt >= :startOfDay AND i.createdAt < :endOfDay")
    List<Invoice> findPendingBankTransferInvoicesBetweenWithDetails(
            @Param("statuses") List<InvoiceStatus> statuses,
            @Param("startOfDay") LocalDateTime startOfDay,
            @Param("endOfDay") LocalDateTime endOfDay
    );

    @Query("SELECT COALESCE(SUM(i.grandTotal), 0) FROM Invoice i " +
            "WHERE i.status IN :statuses AND i.patient.userId = :patientId")
    java.math.BigDecimal sumGrandTotalByStatusInAndPatient(@Param("statuses") List<InvoiceStatus> statuses,
                                                           @Param("patientId") UUID patientId);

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

    boolean existsByInvoiceCode(String invoiceCode);

    long countByInvoiceCodeStartingWith(String prefix);

    long countByPatient_UserId(UUID patientId);

    boolean existsByAppointmentAppointmentId(UUID appointmentId);

    Optional<Invoice> findByAppointmentAppointmentId(UUID appointmentId);

    /**
     * Loads the invoice with its service lines. {@code payments} is intentionally NOT
     * fetched here: Hibernate cannot join-fetch two List collections at once
     * (MultipleBagFetchException). The payments are loaded lazily by the service.
     */
    @Query("""
        SELECT DISTINCT i FROM Invoice i
        LEFT JOIN FETCH i.patient p
        LEFT JOIN FETCH p.user
        LEFT JOIN FETCH i.details d
        LEFT JOIN FETCH d.service
        WHERE i.invoiceId = :invoiceId
    """)
    Optional<Invoice> findDetailById(@Param("invoiceId") UUID invoiceId);

    @Query("""
        SELECT i.status, COUNT(i), COALESCE(SUM(i.grandTotal), 0)
        FROM Invoice i
        GROUP BY i.status
    """)
    List<Object[]> aggregateByStatus();

    @Query("SELECT COALESCE(SUM(i.grandTotal), 0) FROM Invoice i " +
            "WHERE i.status = :status AND i.patient.userId = :patientId")
    java.math.BigDecimal sumGrandTotalByStatusAndPatient(@Param("status") InvoiceStatus status,
                                                         @Param("patientId") UUID patientId);

    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        WHERE p.status = com.example.HospitalBE.payment.enums.PaymentStatus.SUCCESS
          AND p.createdAt >= :from
          AND p.createdAt < :to
    """)
    java.math.BigDecimal sumSuccessfulPaymentsBetween(@Param("from") LocalDateTime from,
                                                      @Param("to") LocalDateTime to);

    @Query("""
        SELECT p.paymentMethod, p.status, COUNT(p), COALESCE(SUM(p.amount), 0)
        FROM Payment p
        GROUP BY p.paymentMethod, p.status
    """)
    List<Object[]> aggregatePaymentsByMethod();

    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        WHERE p.invoice.invoiceId = :invoiceId
          AND p.status = com.example.HospitalBE.payment.enums.PaymentStatus.SUCCESS
    """)
    java.math.BigDecimal sumSuccessfulPaymentsForInvoice(@Param("invoiceId") UUID invoiceId);
}
