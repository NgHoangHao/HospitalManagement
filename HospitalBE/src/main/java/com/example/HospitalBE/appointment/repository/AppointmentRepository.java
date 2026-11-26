package com.example.HospitalBE.appointment.repository;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.appointment.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {

    /** Loads everything the reminder email needs in one query (room may be absent). */
    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        JOIN FETCH s.department dep
        LEFT JOIN FETCH s.room
        WHERE a.appointmentId = :appointmentId
    """)
    Optional<Appointment> findByIdForReminder(@Param("appointmentId") UUID appointmentId);

    /** Latest appointment (by start time) of one patient whose visit time is inside [from, to). */
    Optional<Appointment> findFirstByPatient_UserIdAndStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTimeDesc(
            UUID patientId, LocalDateTime from, LocalDateTime to);

    /** Number of appointments of one patient whose visit time is inside [from, to). */
    long countByPatient_UserIdAndStartTimeGreaterThanEqualAndStartTimeLessThan(
            UUID patientId, LocalDateTime from, LocalDateTime to);

    @Query(
            value = """
        SELECT a.*
        FROM appointments a
        JOIN schedule_assignments sa ON a.schedule_id = sa.id
        JOIN doctors d ON sa.doctor_id = d.user_id
        JOIN users u ON d.user_id = u.user_id
        WHERE (
            :doctorName IS NULL
            OR u.full_name COLLATE Vietnamese_100_CI_AI
               LIKE CONCAT('%', :doctorName, '%') COLLATE Vietnamese_100_CI_AI
        )
        AND (:status IS NULL OR a.status = :status)
        AND (:patientId IS NULL OR a.patient_id = :patientId)
        """,
            countQuery = """
        SELECT COUNT(*)
        FROM appointments a
        JOIN schedule_assignments sa ON a.schedule_id = sa.id
        JOIN doctors d ON sa.doctor_id = d.user_id
        JOIN users u ON d.user_id = u.user_id
        WHERE (
            :doctorName IS NULL
            OR u.full_name COLLATE Vietnamese_100_CI_AI
               LIKE CONCAT('%', :doctorName, '%') COLLATE Vietnamese_100_CI_AI
        )
        AND (:status IS NULL OR a.status = :status)
        AND (:patientId IS NULL OR a.patient_id = :patientId)
        """,
            nativeQuery = true
    )
    Page<Appointment> findAllWithFilter(
            @Param("doctorName") String doctorName,
            @Param("status") String status,
            @Param("patientId") UUID patientId,
            Pageable pageable
    );

    @Query("""
        SELECT DISTINCT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        JOIN FETCH s.department dep
        LEFT JOIN FETCH dep.services
        LEFT JOIN FETCH s.room
        WHERE a.appointmentId IN :appointmentIds
    """)
    List<Appointment> findAllByIdsWithDetails(@Param("appointmentIds") Collection<UUID> appointmentIds);

    @Query("""
        SELECT DISTINCT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        JOIN FETCH s.department dep
        LEFT JOIN FETCH dep.services
        LEFT JOIN FETCH s.room
        WHERE a.appointmentId = :appointmentId
    """)
    Optional<Appointment> findByIdWithDetails(@Param("appointmentId") UUID appointmentId);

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

    /**
     * One page of appointment ids of a department.
     *
     * <p>Only the ids are selected so the page can be sliced and counted in the database even
     * though building the response needs several fetch joins. The caller loads the details of
     * exactly the ids of this page.</p>
     */
    @Query(
            value = """
        SELECT a.appointmentId
        FROM Appointment a
        JOIN a.schedule s
        JOIN s.department dep
        WHERE dep.departmentId = :departmentId
        """,
            countQuery = """
        SELECT COUNT(a.appointmentId)
        FROM Appointment a
        JOIN a.schedule s
        JOIN s.department dep
        WHERE dep.departmentId = :departmentId
        """
    )
    Page<UUID> findPageIdsByDepartment(
            @Param("departmentId") UUID departmentId,
            Pageable pageable
    );

    /**
     * One page of appointment ids of a department for a single day range.
     */
    @Query(
            value = """
        SELECT a.appointmentId
        FROM Appointment a
        JOIN a.schedule s
        JOIN s.department dep
        WHERE dep.departmentId = :departmentId
          AND a.startTime >= :from
          AND a.startTime < :to
        """,
            countQuery = """
        SELECT COUNT(a.appointmentId)
        FROM Appointment a
        JOIN a.schedule s
        JOIN s.department dep
        WHERE dep.departmentId = :departmentId
          AND a.startTime >= :from
          AND a.startTime < :to
        """
    )
    Page<UUID> findPageIdsByDepartmentAndDate(
            @Param("departmentId") UUID departmentId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            Pageable pageable
    );

    /**
     * Appointments of a single patient inside one department, newest first. Used by the
     * patient detail screen, which needs the visit history but not the whole department queue.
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
          AND a.patient.userId = :patientId
        ORDER BY a.startTime DESC
    """)
    List<Appointment> findAllByDepartmentIdAndPatientId(
            @Param("departmentId") UUID departmentId,
            @Param("patientId") UUID patientId
    );

    @Query("""
        SELECT DISTINCT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        LEFT JOIN FETCH s.department dep
        LEFT JOIN FETCH doc.department docDep
        LEFT JOIN FETCH s.room
        WHERE p.userId = :patientId
        ORDER BY a.startTime DESC
    """)
    List<Appointment> findAllWithDoctorByPatientId(@Param("patientId") UUID patientId);

    @Query("""
        SELECT DISTINCT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH p.user pu
        JOIN FETCH a.schedule s
        JOIN FETCH s.doctor doc
        JOIN FETCH doc.user du
        LEFT JOIN FETCH s.department dep
        WHERE doc.userId = :doctorId
        ORDER BY a.startTime DESC
    """)
    List<Appointment> findAllWithPatientByDoctorId(@Param("doctorId") UUID doctorId);

    boolean existsByPatient_UserIdAndSchedule_Doctor_UserId(UUID patientId, UUID doctorId);

    @Query("""
        SELECT a FROM Appointment a
<<<<<<< HEAD
        JOIN FETCH a.patient p
        JOIN FETCH a.schedule s
        WHERE s.id IN :scheduleIds
          AND a.status IN :statuses
    """)
    List<Appointment> findByScheduleIdsAndStatuses(
            @Param("scheduleIds") Collection<UUID> scheduleIds,
            @Param("statuses") Collection<AppointmentStatus> statuses
=======
        JOIN FETCH a.schedule s
        LEFT JOIN FETCH s.room
        WHERE a.startTime >= :from
          AND a.startTime < :to
    """)
    List<Appointment> findAllInTimeRangeWithSchedule(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
>>>>>>> origin/main
    );
}
