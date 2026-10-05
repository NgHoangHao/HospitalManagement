package com.example.HospitalBE.schedule.generation.repository;

import com.example.HospitalBE.schedule.generation.entity.Schedule;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, UUID> {

    List<Schedule> findByGenerationId(UUID generationId);

    List<Schedule> findByStatusAndDoctor_User_EmailAndWorkDateBetween(AssignmentStatus status, String doctorUserEmail, LocalDate workDateAfter, LocalDate workDateBefore);
}
