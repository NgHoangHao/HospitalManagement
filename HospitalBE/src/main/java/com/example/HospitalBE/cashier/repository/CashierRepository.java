package com.example.HospitalBE.cashier.repository;

import com.example.HospitalBE.cashier.entity.Cashier;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CashierRepository extends JpaRepository<Cashier, UUID> {
}
