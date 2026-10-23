package com.example.HospitalBE.appointment.repository;

import com.example.HospitalBE.appointment.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    @Query("""
        SELECT DISTINCT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        JOIN FETCH s.department dep
        LEFT JOIN FETCH s.room
        WHERE dep.departmentId = :departmentId
        ORDER BY a.queueNumber ASC, a.startTime ASC
    """)
    List<Appointment> findAllByDepartmentId(@Param("departmentId") UUID departmentId);

    @Query("""
        select a from Appointment a
        join fetch a.schedule s
        join fetch s.doctor d
        join fetch d.user du
        left join fetch s.room r
        where a.patient.userId in :patientIds
          and a.startTime = (
              select max(a2.startTime) from Appointment a2
              where a2.patient.userId = a.patient.userId
          )
    """)
    List<Appointment> findLatestByPatientIds(@Param("patientIds") Collection<UUID> patientIds);
    /**
     * Appointments of one department on one day, ordered by the queue number printed on the
     * patient's booking. Used by the department manager to manage the day's arrivals.
     */
    @Query("""
        SELECT DISTINCT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        JOIN FETCH s.department dep
        LEFT JOIN FETCH s.room
        WHERE dep.departmentId = :departmentId
          AND a.startTime >= :from
          AND a.startTime < :to
        ORDER BY a.queueNumber ASC, a.startTime ASC
    """)
    List<Appointment> findByDepartmentAndDate(
            @Param("departmentId") UUID departmentId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );
}
