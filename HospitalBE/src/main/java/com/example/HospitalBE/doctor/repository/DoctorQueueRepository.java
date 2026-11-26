package com.example.HospitalBE.doctor.repository;

import com.example.HospitalBE.appointment.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Read-only appointment access used by the doctor workspace (queue, schedule and
 * patient directory).
 *
 * Kept in the doctor module so the doctor features do not depend on changes to the
 * shared appointment module.
 */
@Repository
public interface DoctorQueueRepository extends JpaRepository<Appointment, UUID> {

    /**
     * All appointments of one doctor with a start time inside [from, to), enriched with the
     * patient, the schedule, room and department, and the medical record when it already exists.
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
        LEFT JOIN FETCH a.medicalRecord
        WHERE doc.userId = :doctorUserId
          AND a.startTime >= :from
          AND a.startTime < :to
    """)
    List<Appointment> findByDoctorAndDateRange(
            @Param("doctorUserId") UUID doctorUserId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    /**
     * Every booked (non-availability) appointment of one doctor, newest first.
     * Used by the doctor patient directory and by the appointment desk.
     */
    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH s.department dep
        LEFT JOIN FETCH s.room
        LEFT JOIN FETCH a.medicalRecord
        WHERE doc.userId = :doctorUserId
          AND a.status IN (com.example.HospitalBE.appointment.enums.AppointmentStatus.BOOKED,
                           com.example.HospitalBE.appointment.enums.AppointmentStatus.COMPLETED,
                           com.example.HospitalBE.appointment.enums.AppointmentStatus.CLOSED)
        ORDER BY a.startTime DESC
    """)
    List<Appointment> findVisitsByDoctor(@Param("doctorUserId") UUID doctorUserId);
}
