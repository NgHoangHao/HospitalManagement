package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.Schedule;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, UUID> {

    List<Schedule> findByGenerationId(UUID generationId);

    List<Schedule> findByStatusAndDoctor_User_EmailAndWorkDateBetween(AssignmentStatus status, String doctorUserEmail, LocalDate workDateAfter, LocalDate workDateBefore);

    @Query("""
        select s from Schedule s
        join fetch s.shift
        join fetch s.room
        join fetch s.doctor
        join fetch s.department
        where s.assignmentType = :type
          and s.workDate between :from and :to
    """)
    List<Schedule> findForSlotGeneration(@Param("type") AssignmentType type,
                                         @Param("from") LocalDate from,
                                         @Param("to") LocalDate to);
}
