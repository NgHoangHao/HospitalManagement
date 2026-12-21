package com.example.HospitalBE.user.repository;

import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID>, JpaSpecificationExecutor<User> {

    Optional<User> findByEmail(String email);
    Optional<User> findByPhone(String phone);

    @Query("""
            SELECT DISTINCT u FROM User u
            LEFT JOIN FETCH u.roles
            LEFT JOIN FETCH u.patient
            LEFT JOIN FETCH u.doctor
            LEFT JOIN FETCH u.cashier
            LEFT JOIN FETCH u.departmentManager dm
            LEFT JOIN FETCH dm.department
            LEFT JOIN FETCH u.admin
            WHERE u.email = :email
            """)
    Optional<User> findByEmailWithRoles(@Param("email") String email);

    @Query("""
            SELECT DISTINCT u FROM User u
            LEFT JOIN FETCH u.roles
            LEFT JOIN FETCH u.patient
            LEFT JOIN FETCH u.doctor d
            LEFT JOIN FETCH d.department
            LEFT JOIN FETCH u.cashier
            LEFT JOIN FETCH u.departmentManager dm
            LEFT JOIN FETCH dm.department
            LEFT JOIN FETCH u.admin
            WHERE u.userId IN :ids
            """)
    List<User> findAllByUserIdInWithDetails(@Param("ids") Collection<UUID> ids);

    long countByStatus(UserStatus status);

    @Query("""
            SELECT UPPER(r.roleName), COUNT(DISTINCT u.userId)
            FROM User u
            JOIN u.roles r
            GROUP BY UPPER(r.roleName)
            """)
    List<Object[]> countUsersByRole();

    boolean existsByPhone(String phone);
    boolean existsByEmail(String email);
}
