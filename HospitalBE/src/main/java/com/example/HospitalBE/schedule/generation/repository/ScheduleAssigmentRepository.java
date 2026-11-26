package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ScheduleAssigmentRepository extends JpaRepository<ScheduleAssignment, UUID> {

    @Query("""
        select s from ScheduleAssignment s
        join fetch s.shift
        join fetch s.doctor d
        join fetch d.user
        join fetch s.department
        left join fetch s.room
        where s.id = :id
    """)
    Optional<ScheduleAssignment> findByIdWithDetails(@Param("id") UUID id);

    List<ScheduleAssignment> findByGenerationId(UUID generationId);

    List<ScheduleAssignment> findByStatusAndDoctor_User_EmailAndWorkDateBetween(AssignmentStatus status, String doctorUserEmail, LocalDate workDateAfter, LocalDate workDateBefore);

    @Query("""
        select s from ScheduleAssignment s
        join fetch s.shift
        join fetch s.room
        join fetch s.doctor d
        join fetch d.user
        join fetch s.department
        where s.assignmentType = :type
          and s.workDate between :from and :to
    """)
    List<ScheduleAssignment> findForSlotGeneration(@Param("type") AssignmentType type,
                                                   @Param("from") LocalDate from,
                                                   @Param("to") LocalDate to);

    List<ScheduleAssignment> findByWorkDateBetween(LocalDate startDate, LocalDate endDate);

    /**
     * Returns the active schedules of a room within an inclusive date range.
     * Fetch joins keep the mapper from triggering lazy loads per row.
     */
    @Query("""
        select s from ScheduleAssignment s
        join fetch s.shift
        join fetch s.doctor d
        join fetch d.user
        join fetch s.department
        left join fetch s.room
        where s.room.roomId = :roomId
          and s.workDate between :startDate and :endDate
          and s.status <> com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.CANCELLED
        order by s.workDate asc, s.shift.startTime asc
    """)
    List<ScheduleAssignment> findActiveByRoomAndWorkDateBetween(
            @Param("roomId") UUID roomId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    Void deleteByGeneration_Id(UUID generationId);

    boolean existsByDoctor_UserIdAndWorkDateAndShift_ShiftId(UUID doctorUserId, LocalDate workDate, UUID shiftShiftId);

    boolean existsByWorkDateAndRoom_RoomIdAndShift_ShiftId(LocalDate workDate, UUID roomRoomId, UUID shiftShiftId);

    /** Used before deleting a shift so a referenced shift is never removed. */
    boolean existsByShift_ShiftId(UUID shiftId);

    @Query("SELECT sa FROM ScheduleAssignment sa " +
            "WHERE (:workDate IS NULL OR sa.workDate = :workDate)")
    List<ScheduleAssignment> findAllByWorkDate(@Param("workDate") LocalDate workDate);

    /**
     * Active schedules of one department within an inclusive date range.
     * Fetch joins keep the response mapper from issuing a query per assignment.
     */
    @Query("""
        select s from ScheduleAssignment s
        join fetch s.shift
        join fetch s.doctor d
        join fetch d.user
        join fetch s.department dep
        left join fetch s.room
        where dep.departmentId = :departmentId
          and s.workDate between :startDate and :endDate
          and s.status <> com.example.HospitalBE.schedule.generation.enums.AssignmentStatus.CANCELLED
        order by s.workDate asc, s.shift.startTime asc
    """)
    List<ScheduleAssignment> findActiveByDepartmentAndWorkDateBetween(
            @Param("departmentId") UUID departmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
