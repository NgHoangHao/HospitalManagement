package com.example.HospitalBE.schedule.generation.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.model.enums.user.UserStatus;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.entity.Schedule;
import com.example.HospitalBE.schedule.generation.entity.ScheduleGeneration;
import com.example.HospitalBE.schedule.generation.entity.ScheduleSummary;
import com.example.HospitalBE.schedule.generation.entity.ScheduleViolation;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import com.example.HospitalBE.schedule.generation.enums.ViolationType;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleGenerationMapper;
import com.example.HospitalBE.schedule.generation.repository.ScheduleGenerationRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleSummaryRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleViolationRepository;
import com.example.HospitalBE.schedule.generation.service.ScheduleGenerationService;
import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.repository.ShiftRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.print.Doc;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScheduleGenerationServiceImpl implements ScheduleGenerationService {
    private final ScheduleGenerationRepository generationRepository;
    private final ScheduleRepository scheduleRepository;
    private final ScheduleViolationRepository violationRepository;
    private final ScheduleSummaryRepository summaryRepository;

    private final DoctorRepository doctorRepository;
    private final ShiftRepository shiftRepository;
    private final RoomRepository roomRepository;

    private final ScheduleSolver scheduleSolver;
    private final ScheduleGenerationMapper scheduleGenerationMapper;

    @Override
    @Transactional
    public ScheduleGenerationResponse generateSchedule(GenerateScheduleRequest request) {
        YearMonth month = YearMonth.of(request.year(), request.month());

        if (generationRepository.existsByYearAndMonth(request.year(), request.month())) {
            throw new AppException(ErrorCode.SCHEDULE_GENERATION_ALREADY_EXISTED);
        }

        List<Doctor> doctors = doctorRepository.findByUser_Status(UserStatus.ACTIVE);
        if (doctors.isEmpty()) {
            throw new AppException(ErrorCode.DOCTOR_ACTIVE_NOT_FOUND);
        }

        List<Shift> shifts = shiftRepository.findByActiveTrueOrderByStartTimeAsc();

        if (shifts.isEmpty()) {
            throw new AppException(ErrorCode.SHIFT_ACTIVE_NOT_FOUND);
        }

        List<Room> rooms = roomRepository.findByStatusAndDepartmentNotNull(RoomStatus.ACTIVE);

        ScheduleGeneration generation = ScheduleGeneration
                .builder()
                .year(request.year())
                .month(request.month())
                .status(GenerationStatus.RUNNING)
                .startedAt(LocalDateTime.now())
                .completedAt(null)
                .totalDoctors(doctors.size())
                .targetMinutes(0)
                .assignedMinutes(0)
                .shortageMinutes(0)
                .build();

        generation = generationRepository.save(generation);

        try {
            List<DoctorCandidate> candidates = buildDoctorCandidates(doctors);

            int totalTarget = candidates.stream()
                    .mapToInt(DoctorCandidate::monthlyTargetMinutes)
                    .sum();

            generation.setTargetMinutes(totalTarget);

            ScheduleSolverInput input = new ScheduleSolverInput(
                    month.atDay(1),
                    month.atEndOfMonth(),
                    candidates,
                    scheduleGenerationMapper.toShiftDefinitionList(shifts),
                    scheduleGenerationMapper.toRoomInputList(rooms));

            ScheduleSolverResult result = scheduleSolver.solve(input);

            if (!result.feasible()) {
                generation.setStatus(GenerationStatus.FAILED);
                generation.setErrorMessage(result.errorMessage());
                generation.setCompletedAt(LocalDateTime.now());
                generationRepository.save(generation);
                throw new BusinessException(result.errorMessage());
            }

            Map<UUID, Doctor> doctorMap = doctors.stream()
                    .collect(Collectors.toMap(Doctor::getUserId, d -> d));

            Map<UUID, Shift> shiftMap = shifts.stream()
                    .collect(Collectors.toMap(Shift::getShiftId, s -> s));

            int assignedMinutes = 0;
            int hospitalDutyMinutes = 0;
            int roomAssignedMinutes = 0;

            Map<String, Integer> roomUsage = new HashMap<>();

            for (WorkingAssignment assignment : result.assignments()) {
                Doctor doctor = doctorMap.get(assignment.doctorId());
                Shift shift = shiftMap.get(assignment.shiftId());

                if (doctor == null || shift == null) {
                    throw new BusinessException("Solver return unknown doctor or shift");
                }

                List<Room> departmentRooms = rooms.stream()
                        .filter(r -> r.getDepartment().getDepartmentId().equals(assignment.departmentId()))
                        .filter(r -> r.getStatus() == RoomStatus.ACTIVE)
                        .toList();

                Room room = findAvailableRoom(
                        departmentRooms,
                        assignment.workDate(),
                        shift.getShiftId(),
                        roomUsage);

                AssignmentType type;

                if (room != null) {
                    type = AssignmentType.ROOM_ASSIGNED;
                    roomAssignedMinutes += shift.getDurationMinutes();
                } else {
                    type = AssignmentType.HOSPITAL_DUTY;
                    hospitalDutyMinutes += shift.getDurationMinutes();
                }

                assignedMinutes += shift.getDurationMinutes();

                Schedule schedule = Schedule.builder()
                        .doctor(doctor)
                        .generation(generation)
                        .department(doctor.getDepartment())
                        .shift(shift)
                        .room(room)
                        .workDate(assignment.workDate())
                        .workingMinutes(shift.getDurationMinutes())
                        .overtime(false)
                        .assignmentType(type)
                        .status(AssignmentStatus.GENERATED)
                        .build();

                scheduleRepository.save(schedule);
            }

            for (DoctorWorkload workload : result.workloads()) {
                Doctor doctor = doctorMap.get(workload.doctorId());

                int doctorRoomMinutes = scheduleRepository.findByGenerationId(generation.getId())
                        .stream()
                        .filter(s -> s.getDoctor().getUserId().equals(doctor.getUserId()))
                        .filter(a -> a.getRoom() != null)
                        .mapToInt(Schedule::getWorkingMinutes)
                        .sum();

                int doctorHospitalMinutes = scheduleRepository.findByGenerationId(generation.getId())
                        .stream()
                        .filter(s -> s.getDoctor().getUserId().equals(doctor.getUserId()))
                        .filter(s -> s.getRoom() == null)
                        .mapToInt(Schedule::getWorkingMinutes)
                        .sum();

                ScheduleSummary summary = ScheduleSummary
                        .builder()
                        .generation(generation)
                        .doctor(doctor)
                        .targetMinutes(workload.targetMinutes())
                        .assignedMinutes(workload.assignedMinutes())
                        .shortageMinutes(workload.shortageMinutes())
                        .roomAssignedMinutes(doctorRoomMinutes)
                        .hospitalDutyMinutes(doctorHospitalMinutes)
                        .targetFulfilled(workload.targetMinutes() == 0)
                        .build();

                summaryRepository.save(summary);

                if (workload.shortageMinutes() > 0) {
                    violationRepository.save(
                            ScheduleViolation
                                    .builder()
                                    .generation(generation)
                                    .doctor(doctor)
                                    .type(ViolationType.TARGET_SHORTAGE)
                                    .message("Doctor will not reach monthly target")
                                    .minutes(workload.shortageMinutes())
                                    .build());
                }
            }

            generation.setAssignedMinutes(assignedMinutes);
            generation.setShortageMinutes(Math.max(0, totalTarget - assignedMinutes));
            generation.setStatus(GenerationStatus.GENERATED);
            generation.setCompletedAt(LocalDateTime.now());
            generation = generationRepository.save(generation);

            return scheduleGenerationMapper.toScheduleGenerationResponse(generation);

        } catch (BusinessException e) {
            throw new BusinessException(e.getMessage());
        } catch (Exception e) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    @Override
    @Transactional
    public Void acceptSchedule(UUID scheduleId) {
        ScheduleGeneration generation = generationRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_GENERATION_NOT_FOUND)
        );

        if (generation.getStatus() != GenerationStatus.GENERATED) {
            throw new AppException(ErrorCode.SCHEDULE_GENERATION_NOT_GENERATED_TYPE);
        }

        List<Schedule> schedules = scheduleRepository.findByGenerationId(generation.getId());
        for (Schedule schedule : schedules) {
            schedule.setStatus(AssignmentStatus.PUBLISHED);
        }
        scheduleRepository.saveAll(schedules);

        generation.setStatus(GenerationStatus.PUBLISHED);
        generationRepository.save(generation);
        return null;
    }

    @Override
    public Void cancelSchedule(UUID scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_NOT_FOUND)
        );
        if (schedule.getStatus() == AssignmentStatus.PUBLISHED) {
            throw new AppException(ErrorCode.CANNOT_CANCEL_SCHEDULE);
        }
        schedule.setStatus(AssignmentStatus.CANCELLED);
        scheduleRepository.save(schedule);
        return null;
    }

    @Override
    public List<ScheduleGenerationResponse> getAllSchedule() {
        return generationRepository.findAll().stream()
                .map(scheduleGenerationMapper::toScheduleGenerationResponse)
                .toList();
    }

    private List<DoctorCandidate> buildDoctorCandidates(List<Doctor> doctors) {
        List<DoctorCandidate> candidates = new ArrayList<>();

        for (Doctor doctor : doctors) {
            if (doctor.getDepartment() == null) {
                continue;
            }
            candidates.add(
                    new DoctorCandidate(
                            doctor.getUserId(),
                            doctor.getDepartment().getDepartmentId(),
                            doctor.getMonthlyTargetHours() * 60,
                            true));
        }
        return candidates;
    }

    private Room findAvailableRoom(
            List<Room> rooms,
            LocalDate date,
            UUID shiftId,
            Map<String, Integer> roomUsage) {
        for (Room room : rooms) {
            String key = room.getRoomId() + "_" + date + "_" + shiftId;
            int used = roomUsage.getOrDefault(key, 0);

            if (used < room.getCapacity()) {
                roomUsage.put(key, used + 1);
                return room;
            }
        }
        return null;
    }
}
