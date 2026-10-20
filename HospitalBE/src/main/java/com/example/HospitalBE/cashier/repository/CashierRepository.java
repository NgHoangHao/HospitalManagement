package com.example.HospitalBE.cashier.repository;

import com.example.HospitalBE.cashier.entity.Cashier;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CashierRepository extends JpaRepository<Cashier, UUID> {

    @Query(
        value = """
            SELECT c FROM Cashier c
            JOIN FETCH c.user u
            WHERE (:search IS NULL OR :search = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:status IS NULL OR u.status = :status)
        """,
        countQuery = """
            SELECT COUNT(c) FROM Cashier c
            JOIN c.user u
            WHERE (:search IS NULL OR :search = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:status IS NULL OR u.status = :status)
        """
    )
    Page<Cashier> findAllCashiers(
        @Param("search") String search,
        @Param("status") UserStatus status,
        Pageable pageable
    );
}

