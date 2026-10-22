package com.example.HospitalBE.department_manager.repository;

import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface DepartmentManagerRepository extends JpaRepository<DepartmentManager, UUID> {

    @Query("""
        SELECT dm FROM DepartmentManager dm
        JOIN FETCH dm.user u
        LEFT JOIN FETCH dm.department d
        WHERE u.email = :email
    """)
    Optional<DepartmentManager> findByUser_Email(@Param("email") String email);

    @Query(
        value = """
            SELECT dm FROM DepartmentManager dm
            JOIN FETCH dm.user u
            LEFT JOIN FETCH dm.department d
            WHERE (:search IS NULL OR :search = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(dm.employeeCode) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:status IS NULL OR u.status = :status)
              AND (:departmentId IS NULL OR d.departmentId = :departmentId)
        """,
        countQuery = """
            SELECT COUNT(dm) FROM DepartmentManager dm
            JOIN dm.user u
            LEFT JOIN dm.department d
            WHERE (:search IS NULL OR :search = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(dm.employeeCode) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:status IS NULL OR u.status = :status)
              AND (:departmentId IS NULL OR d.departmentId = :departmentId)
        """
    )
    Page<DepartmentManager> findAllDepartmentManagers(
        @Param("search") String search,
        @Param("status") UserStatus status,
        @Param("departmentId") UUID departmentId,
        Pageable pageable
    );
}
