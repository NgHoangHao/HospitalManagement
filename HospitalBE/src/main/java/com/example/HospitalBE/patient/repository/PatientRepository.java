package com.example.HospitalBE.patient.repository;

import com.example.HospitalBE.patient.entity.Patient;
import com.example.HospitalBE.user.enums.Gender;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.UUID;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, UUID>,
        JpaSpecificationExecutor<Patient> {
    Optional<Patient> findByCitizenId(String citizenId);

    @Query(value = """
        select p from Patient p
        join fetch p.user u
        where (:keyword is null or lower(u.fullName) like lower(concat('%', :keyword, '%')))
          and (:gender is null or u.gender = :gender)
          and (:userStatus is null or u.status = :userStatus)
          and (:maxDob is null or u.dateOfBirth <= :maxDob)
          and (:minDob is null or u.dateOfBirth > :minDob)
        """,
            countQuery = """
        select count(p) from Patient p
        join p.user u
        where (:keyword is null or lower(u.fullName) like lower(concat('%', :keyword, '%')))
          and (:gender is null or u.gender = :gender)
          and (:userStatus is null or u.status = :userStatus)
          and (:maxDob is null or u.dateOfBirth <= :maxDob)
          and (:minDob is null or u.dateOfBirth > :minDob)
        """)
    Page<Patient> findAllWithFilter(
            @Param("keyword") String keyword,
            @Param("gender") Gender gender,
            @Param("userStatus") UserStatus userStatus,
            @Param("maxDob") LocalDate maxDob,
            @Param("minDob") LocalDate minDob,
            Pageable pageable);
}
