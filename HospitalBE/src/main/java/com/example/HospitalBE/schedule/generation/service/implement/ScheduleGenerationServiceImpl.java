package com.example.HospitalBE.schedule.generation.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationDetailResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.entity.*;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import com.example.HospitalBE.schedule.generation.enums.ViolationType;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleAssignmentMapper;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleGenerationMapper;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleGenerationRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleSummaryRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleViolationRepository;
import com.example.HospitalBE.schedule.generation.service.ScheduleGenerationService;
import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.enums.ShiftType;
import com.example.HospitalBE.shift.repository.ShiftRepository;
import com.example.HospitalBE.user.enums.UserStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScheduleGenerationServiceImpl implements ScheduleGenerationService {
    private static final List<GenerationStatus> ACTIVE_GENERATION_STATUSES = List.of(
            GenerationStatus.RUNNING,
            GenerationStatus.GENERATED,
            GenerationStatus.PUBLISHED
    );

    private final ScheduleGenerationRepository generationRepository;
    private final ScheduleAssigmentRepository scheduleRepository;
    private final ScheduleViolationRepository violationRepository;
    private final ScheduleSummaryRepository summaryRepository;

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final ShiftRepository shiftRepository;
    private final RoomRepository roomRepository;

    private final ScheduleSolver scheduleSolver;
    private final ScheduleGenerationMapper scheduleGenerationMapper;
    private final ScheduleAssignmentMapper scheduleAssignmentMapper;
    private final PlatformTransactionManager transactionManager;

    private record Interval(LocalDateTime start, LocalDateTime end) {
        boolean overlaps(Interval other) {
            return start.isBefore(other.end) && other.start.isBefore(end);
        }
    }

    private record PreparedGenerationContext(
            ScheduleSolverInput solverInput,
            int totalDoctors,
            int targetMinutes,
            Map<UUID, Doctor> doctorById,
            Map<UUID, Shift> shiftById,
            List<Room> rooms,
            List<ScheduleAssignment> existingAssignments
    ) {}

    @Override
    public ScheduleGenerationResponse generateSchedule(GenerateScheduleRequest request, UUID scopeDepartmentId) {
        if (request == null) {
            throw new BusinessException("Request is required");
        }
        YearMonth month = YearMonth.of(request.year(), request.month());
        TransactionTemplate writeTx = new TransactionTemplate(transactionManager);
        TransactionTemplate readTx = new TransactionTemplate(transactionManager);
        readTx.setReadOnly(true);

        // Tx 1: Validate uniqueness and immediately record RUNNING status.
        UUID generationId = Objects.requireNonNull(writeTx.execute(status -> {
            Department department = null;
            if (scopeDepartmentId != null) {
                department = departmentRepository.findById(scopeDepartmentId)
                        .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
                if (generationRepository.existsByDepartment_DepartmentIdAndYearAndMonthAndStatusIn(
                        scopeDepartmentId,
                        request.year(),
                        request.month(),
                        ACTIVE_GENERATION_STATUSES)) {
                    throw new AppException(ErrorCode.SCHEDULE_GENERATION_ALREADY_EXISTED);
                }
            } else {
                if (generationRepository.existsByDepartmentIsNullAndYearAndMonthAndStatusIn(
                        request.year(),
                        request.month(),
                        ACTIVE_GENERATION_STATUSES)) {
                    throw new AppException(ErrorCode.SCHEDULE_GENERATION_ALREADY_EXISTED);
                }
            }

            ScheduleGeneration created = generationRepository.saveAndFlush(
                    ScheduleGeneration.builder()
                            .department(department)
                            .year(request.year())
                            .month(request.month())
                            .status(GenerationStatus.RUNNING)
                            .startedAt(LocalDateTime.now())
                            .totalDoctors(0)
                            .targetMinutes(0)
                            .assignedMinutes(0)
                            .shortageMinutes(0)
                            .build());
            return created.getId();
        }));

        try {
            // Tx 2 (read-only): Load domain inputs and release DB connection before running CP-SAT.
            PreparedGenerationContext context = Objects.requireNonNull(
                    readTx.execute(status -> prepareGenerationInputs(month, scopeDepartmentId)));

            // Outside DB transaction: Solve CP-SAT optimization in memory.
            ScheduleSolverResult result = scheduleSolver.solve(context.solverInput());
            if (!result.feasible()) {
                throw new BusinessException(
                        result.errorMessage() == null ? result.solverStatus() : result.errorMessage());
            }

            // Tx 3: Assign rooms, persist assignments/summaries/violations, and mark GENERATED.
            return Objects.requireNonNull(
                    writeTx.execute(status -> persistGeneratedSchedule(generationId, month, context, result)));
        } catch (Exception exception) {
            String message = exception.getMessage() == null
                    ? exception.getClass().getSimpleName()
                    : exception.getMessage();
            try {
                writeTx.executeWithoutResult(status -> {
                    ScheduleGeneration generation = generationRepository.findById(generationId).orElseThrow();
                    generation.setStatus(GenerationStatus.FAILED);
                    generation.setErrorMessage(message.length() > 1000 ? message.substring(0, 1000) : message);
                    generation.setCompletedAt(LocalDateTime.now());
                    generationRepository.save(generation);
                });
            } catch (RuntimeException persistFailure) {
                exception.addSuppressed(persistFailure);
            }
            if (exception instanceof AppException appException) {
                throw appException;
            }
            if (exception instanceof BusinessException businessException) {
                throw businessException;
            }
            throw new BusinessException(message);
        }
    }

    private PreparedGenerationContext prepareGenerationInputs(YearMonth month, UUID scopeDepartmentId) {
        List<Doctor> doctors = scopeDepartmentId != null
                ? doctorRepository.findByUserStatusAndDepartmentId(UserStatus.ACTIVE, scopeDepartmentId)
                : doctorRepository.findByUser_Status(UserStatus.ACTIVE);
        if (scopeDepartmentId != null) {
            doctors = doctors.stream()
                    .filter(d -> d.getDepartment() != null
                            && scopeDepartmentId.equals(d.getDepartment().getDepartmentId()))
                    .toList();
        }
        if (doctors.isEmpty()) {
            throw new AppException(ErrorCode.DOCTOR_ACTIVE_NOT_FOUND);
        }

        List<Shift> shifts = shiftRepository.findByActiveTrueAndTypeInOrderByStartTimeAsc(
                List.of(ShiftType.MORNING, ShiftType.AFTERNOON));
        if (shifts.isEmpty()) {
            throw new AppException(ErrorCode.SHIFT_ACTIVE_NOT_FOUND);
        }

        List<Room> rooms = scopeDepartmentId != null
                ? roomRepository.findByStatusAndDepartment_DepartmentId(RoomStatus.ACTIVE, scopeDepartmentId)
                : roomRepository.findByStatusAndDepartmentNotNull(RoomStatus.ACTIVE);
        if (scopeDepartmentId != null) {
            rooms = rooms.stream()
                    .filter(r -> r.getDepartment() != null
                            && scopeDepartmentId.equals(r.getDepartment().getDepartmentId()))
                    .toList();
        }

        List<DoctorCandidate> candidates = buildDoctorCandidates(doctors);
        if (candidates.isEmpty()) {
            throw new BusinessException("No active doctors with departments");
        }

        Map<UUID, Doctor> doctorById = doctors.stream()
                .filter(d -> d.getDepartment() != null)
                .collect(Collectors.toMap(Doctor::getUserId, d -> d, (a, b) -> a, LinkedHashMap::new));
        Map<UUID, Shift> shiftById = shifts.stream()
                .collect(Collectors.toMap(Shift::getShiftId, s -> s, (a, b) -> a, LinkedHashMap::new));

        // Include previous day for overnight doctor/room conflicts.
        LocalDate windowStart = month.atDay(1).minusDays(1);
        LocalDate windowEnd = month.atEndOfMonth();
        List<ScheduleAssignment> existing = (scopeDepartmentId != null
                ? scheduleRepository.findActiveByDepartmentOrDoctorsAndWorkDateBetween(
                        scopeDepartmentId, doctorById.keySet(), windowStart, windowEnd)
                : scheduleRepository.findByWorkDateBetween(windowStart, windowEnd))
                .stream()
                .filter(a -> a.getStatus() != AssignmentStatus.CANCELLED)
                .toList();

        // Touch lazy associations needed after the read-only transaction closes.
        for (ScheduleAssignment a : existing) {
            if (a.getRoom() != null) {
                a.getRoom().getRoomId();
            }
            if (a.getDoctor() != null) {
                a.getDoctor().getUserId();
            }
            if (a.getShift() != null) {
                a.getShift().getShiftId();
            }
        }

        List<ExistingAssignment> existingDto = existing.stream()
                .filter(a -> a.getDoctor() != null && doctorById.containsKey(a.getDoctor().getUserId()))
                .map(a -> {
                    Shift s = a.getShift();
                    if (s == null || a.getWorkDate() == null) {
                        throw new BusinessException("Invalid existing schedule assignment");
                    }
                    boolean overnight = !s.getEndTime().isAfter(s.getStartTime());
                    return new ExistingAssignment(a.getDoctor().getUserId(), a.getWorkDate(),
                            s.getShiftId(), a.getWorkingMinutes(), s.getStartTime(), s.getEndTime(), overnight);
                })
                .toList();

        ScheduleSolverInput solverInput = new ScheduleSolverInput(
                month.atDay(1),
                month.atEndOfMonth(),
                candidates,
                scheduleGenerationMapper.toShiftDefinitionList(shifts),
                scheduleGenerationMapper.toRoomInputList(rooms),
                existingDto
        );

        int totalTargetMinutes = candidates.stream().mapToInt(DoctorCandidate::monthlyTargetMinutes).sum();
        return new PreparedGenerationContext(
                solverInput,
                candidates.size(),
                totalTargetMinutes,
                doctorById,
                shiftById,
                rooms,
                existing
        );
    }

    private ScheduleGenerationResponse persistGeneratedSchedule(
            UUID generationId,
            YearMonth month,
            PreparedGenerationContext context,
            ScheduleSolverResult result) {
        ScheduleGeneration generation = generationRepository.findById(generationId).orElseThrow();
        generation.setTotalDoctors(context.totalDoctors());
        generation.setTargetMinutes(context.targetMinutes());

        List<ScheduleAssignment> generated = assignRoomsAndBuildAssignments(
                generation,
                result.assignments(),
                context.existingAssignments(),
                context.doctorById(),
                context.shiftById(),
                context.rooms()
        );
        scheduleRepository.saveAll(generated);

        Map<UUID, List<ScheduleAssignment>> generatedByDoctor = generated.stream()
                .collect(Collectors.groupingBy(a -> a.getDoctor().getUserId()));

        LocalDate monthStart = month.atDay(1);
        LocalDate monthEnd = month.atEndOfMonth();
        Map<UUID, List<ScheduleAssignment>> inMonthExistingByDoctor = context.existingAssignments().stream()
                .filter(a -> a.getDoctor() != null
                        && a.getWorkDate() != null
                        && !a.getWorkDate().isBefore(monthStart)
                        && !a.getWorkDate().isAfter(monthEnd))
                .collect(Collectors.groupingBy(a -> a.getDoctor().getUserId()));

        List<ScheduleSummary> summaries = new ArrayList<>();
        List<ScheduleViolation> violations = new ArrayList<>();

        for (DoctorWorkload workload : result.workloads()) {
            Doctor doctor = context.doctorById().get(workload.doctorId());
            if (doctor == null) {
                throw new BusinessException("Unknown doctor in solver workload");
            }

            List<ScheduleAssignment> doctorGenerated =
                    generatedByDoctor.getOrDefault(workload.doctorId(), List.of());
            List<ScheduleAssignment> doctorExistingInMonth =
                    inMonthExistingByDoctor.getOrDefault(workload.doctorId(), List.of());

            int roomMinutes = doctorGenerated.stream()
                    .filter(assignment -> assignment.getRoom() != null)
                    .mapToInt(ScheduleAssignment::getWorkingMinutes)
                    .sum()
                    + doctorExistingInMonth.stream()
                    .filter(assignment -> assignment.getRoom() != null)
                    .mapToInt(ScheduleAssignment::getWorkingMinutes)
                    .sum();

            int hospitalMinutes = doctorGenerated.stream()
                    .filter(assignment -> assignment.getRoom() == null)
                    .mapToInt(ScheduleAssignment::getWorkingMinutes)
                    .sum()
                    + doctorExistingInMonth.stream()
                    .filter(assignment -> assignment.getRoom() == null)
                    .mapToInt(ScheduleAssignment::getWorkingMinutes)
                    .sum();

            summaries.add(
                    ScheduleSummary.builder()
                            .generation(generation)
                            .doctor(doctor)
                            .targetMinutes(workload.targetMinutes())
                            .assignedMinutes(workload.assignedMinutes())
                            .shortageMinutes(workload.shortageMinutes())
                            .roomAssignedMinutes(roomMinutes)
                            .hospitalDutyMinutes(hospitalMinutes)
                            .targetFulfilled(workload.shortageMinutes() == 0)
                            .build()
            );

            if (workload.shortageMinutes() > 0) {
                violations.add(
                        ScheduleViolation.builder()
                                .generation(generation)
                                .doctor(doctor)
                                .type(ViolationType.TARGET_SHORTAGE)
                                .minutes(workload.shortageMinutes())
                                .message("Doctor will not reach monthly target")
                                .build()
                );
            }
        }

        summaryRepository.saveAll(summaries);
        violationRepository.saveAll(violations);

        generation.setAssignedMinutes(
                result.workloads().stream()
                        .mapToInt(DoctorWorkload::assignedMinutes)
                        .sum()
        );
        generation.setShortageMinutes(
                result.workloads().stream()
                        .mapToInt(DoctorWorkload::shortageMinutes)
                        .sum()
        );
        generation.setStatus(GenerationStatus.GENERATED);
        generation.setCompletedAt(LocalDateTime.now());
        return scheduleGenerationMapper.toScheduleGenerationResponse(generationRepository.save(generation));
    }

    /**
     * Two-pass Soft Room Affinity assignment:
     * 1. Select a preferred "home" room for each doctor (reusing their most frequent existing room in
     *    the department if present, otherwise selecting the department room with the best availability
     *    and least contention).
     * 2. Pass 1: Assign each doctor's preferred home room to every shift where that room is free,
     *    keeping doctors in a consistent room throughout the month.
     * 3. Pass 2: For individual shifts where a doctor's home room had a conflict, rescue the shift
     *    by assigning any other free active room in the same department. Only shifts where all
     *    department rooms are occupied fall back to HOSPITAL_DUTY.
     */
    private List<ScheduleAssignment> assignRoomsAndBuildAssignments(
            ScheduleGeneration generation,
            List<WorkingAssignment> workingAssignments,
            List<ScheduleAssignment> existingAssignments,
            Map<UUID, Doctor> doctorById,
            Map<UUID, Shift> shiftById,
            List<Room> activeRooms) {
        Map<UUID, List<Room>> roomsByDepartment = activeRooms.stream()
                .filter(room -> room.getDepartment() != null && room.getStatus() == RoomStatus.ACTIVE)
                .sorted(Comparator.comparing(
                        Room::getRoomNumber, Comparator.nullsLast(String::compareTo))
                        .thenComparing(Room::getRoomId))
                .collect(Collectors.groupingBy(
                        room -> room.getDepartment().getDepartmentId(),
                        LinkedHashMap::new,
                        Collectors.toList()));

        Map<UUID, Room> activeRoomById = activeRooms.stream()
                .filter(room -> room.getDepartment() != null && room.getStatus() == RoomStatus.ACTIVE)
                .collect(Collectors.toMap(Room::getRoomId, r -> r, (a, b) -> a));

        // Initialize room occupancy from existing non-cancelled assignments (1 doctor per room per interval).
        Map<UUID, List<Interval>> roomOccupancy = new HashMap<>();
        Map<UUID, Map<UUID, Integer>> existingRoomFrequencyByDoctor = new HashMap<>();

        for (ScheduleAssignment assignment : existingAssignments) {
            if (assignment.getRoom() == null
                    || !activeRoomById.containsKey(assignment.getRoom().getRoomId())) {
                continue;
            }
            if (assignment.getShift() == null || assignment.getWorkDate() == null) {
                throw new BusinessException("Existing room assignment has no shift or work date");
            }
            UUID roomId = assignment.getRoom().getRoomId();
            roomOccupancy.computeIfAbsent(roomId, ignored -> new ArrayList<>())
                    .add(interval(assignment.getWorkDate(), assignment.getShift()));

            if (assignment.getDoctor() != null && doctorById.containsKey(assignment.getDoctor().getUserId())) {
                existingRoomFrequencyByDoctor
                        .computeIfAbsent(assignment.getDoctor().getUserId(), ignored -> new HashMap<>())
                        .merge(roomId, 1, Integer::sum);
            }
        }

        // Validate solver output and group chronologically per doctor.
        Map<UUID, List<WorkingAssignment>> assignmentsByDoctor = new LinkedHashMap<>();
        List<WorkingAssignment> sortedWorking = workingAssignments.stream()
                .sorted(Comparator.comparing(WorkingAssignment::workDate)
                        .thenComparing(a -> {
                            Shift s = shiftById.get(a.shiftId());
                            return s != null ? s.getStartTime() : null;
                        }, Comparator.nullsLast(Comparator.naturalOrder()))
                        .thenComparing(WorkingAssignment::doctorId))
                .toList();

        for (WorkingAssignment assignment : sortedWorking) {
            Doctor doctor = doctorById.get(assignment.doctorId());
            if (doctor == null || doctor.getDepartment() == null) {
                throw new BusinessException("Solver returned an unknown doctor or a doctor without department");
            }
            Shift shift = shiftById.get(assignment.shiftId());
            if (shift == null) {
                throw new BusinessException("Solver returned an unknown shift: " + assignment.shiftId());
            }
            if (!doctor.getDepartment().getDepartmentId().equals(assignment.departmentId())) {
                throw new BusinessException("Solver returned an assignment with an incorrect department");
            }
            assignmentsByDoctor.computeIfAbsent(assignment.doctorId(), ignored -> new ArrayList<>())
                    .add(assignment);
        }

        // Prioritize doctors who already have an established home room, then deterministic order.
        List<UUID> orderedDoctors = assignmentsByDoctor.keySet().stream()
                .sorted(Comparator.comparing(
                        (UUID docId) -> !existingRoomFrequencyByDoctor.containsKey(docId))
                        .thenComparing(UUID::toString))
                .toList();

        // Determine preferred home room per doctor.
        Map<UUID, Room> preferredRoomByDoctor = new HashMap<>();
        Map<UUID, Integer> preferredCountByRoom = new HashMap<>();

        for (UUID doctorId : orderedDoctors) {
            Doctor doctor = doctorById.get(doctorId);
            UUID deptId = doctor.getDepartment().getDepartmentId();
            List<Room> deptRooms = roomsByDepartment.getOrDefault(deptId, List.of());
            if (deptRooms.isEmpty()) continue;

            List<Interval> doctorIntervals = assignmentsByDoctor.get(doctorId).stream()
                    .map(a -> interval(a.workDate(), shiftById.get(a.shiftId())))
                    .toList();

            Room preferred = null;
            Map<UUID, Integer> freqMap = existingRoomFrequencyByDoctor.get(doctorId);
            if (freqMap != null && !freqMap.isEmpty()) {
                UUID mostUsedRoomId = freqMap.entrySet().stream()
                        .max(Comparator.comparingInt(Map.Entry<UUID, Integer>::getValue)
                                .thenComparing(e -> e.getKey().toString()))
                        .map(Map.Entry::getKey)
                        .orElse(null);
                if (mostUsedRoomId != null) {
                    preferred = deptRooms.stream()
                            .filter(r -> r.getRoomId().equals(mostUsedRoomId))
                            .findFirst()
                            .orElse(null);
                }
            }

            if (preferred == null) {
                // Pick the room with least existing doctors preferring it, then most conflict-free intervals.
                preferred = deptRooms.stream()
                        .max(Comparator
                                .comparingInt((Room r) -> -preferredCountByRoom.getOrDefault(r.getRoomId(), 0))
                                .thenComparingLong(r -> countFreeIntervals(r, doctorIntervals, roomOccupancy)))
                        .orElse(null);
            }

            if (preferred != null) {
                preferredRoomByDoctor.put(doctorId, preferred);
                preferredCountByRoom.merge(preferred.getRoomId(), 1, Integer::sum);
            }
        }

        // Pass 1: Assign each doctor's preferred home room for every shift where it is free.
        Map<WorkingAssignment, Room> assignedRoomByWork = new IdentityHashMap<>();
        for (UUID doctorId : orderedDoctors) {
            Room homeRoom = preferredRoomByDoctor.get(doctorId);
            if (homeRoom == null) continue;
            for (WorkingAssignment assignment : assignmentsByDoctor.get(doctorId)) {
                Interval wanted = interval(assignment.workDate(), shiftById.get(assignment.shiftId()));
                if (isIntervalFree(homeRoom, wanted, roomOccupancy)) {
                    assignedRoomByWork.put(assignment, homeRoom);
                    roomOccupancy.computeIfAbsent(homeRoom.getRoomId(), ignored -> new ArrayList<>())
                            .add(wanted);
                }
            }
        }

        // Pass 2: Rescue shifts where the doctor's home room was occupied by assigning another free department room.
        for (WorkingAssignment assignment : sortedWorking) {
            if (assignedRoomByWork.containsKey(assignment)) continue;
            Doctor doctor = doctorById.get(assignment.doctorId());
            UUID deptId = doctor.getDepartment().getDepartmentId();
            List<Room> deptRooms = roomsByDepartment.getOrDefault(deptId, List.of());
            if (deptRooms.isEmpty()) continue;

            Interval wanted = interval(assignment.workDate(), shiftById.get(assignment.shiftId()));
            for (Room candidateRoom : deptRooms) {
                if (isIntervalFree(candidateRoom, wanted, roomOccupancy)) {
                    assignedRoomByWork.put(assignment, candidateRoom);
                    roomOccupancy.computeIfAbsent(candidateRoom.getRoomId(), ignored -> new ArrayList<>())
                            .add(wanted);
                    break;
                }
            }
        }

        // Build final ScheduleAssignment entities preserving solver order.
        List<ScheduleAssignment> generated = new ArrayList<>(workingAssignments.size());
        for (WorkingAssignment assignment : workingAssignments) {
            Doctor doctor = doctorById.get(assignment.doctorId());
            Shift shift = shiftById.get(assignment.shiftId());
            Room selectedRoom = assignedRoomByWork.get(assignment);

            generated.add(
                    ScheduleAssignment.builder()
                            .generation(generation)
                            .doctor(doctor)
                            .department(doctor.getDepartment())
                            .shift(shift)
                            .room(selectedRoom)
                            .workDate(assignment.workDate())
                            .workingMinutes(shift.getDurationMinutes())
                            .overtime(false)
                            .assignmentType(selectedRoom == null
                                    ? AssignmentType.HOSPITAL_DUTY
                                    : AssignmentType.ROOM_ASSIGNED)
                            .status(AssignmentStatus.GENERATED)
                            .build()
            );
        }

        return generated;
    }

    private static boolean isIntervalFree(
            Room room,
            Interval wanted,
            Map<UUID, List<Interval>> roomOccupancy) {
        return roomOccupancy.getOrDefault(room.getRoomId(), List.of()).stream()
                .noneMatch(wanted::overlaps);
    }

    private static long countFreeIntervals(
            Room room,
            List<Interval> wantedIntervals,
            Map<UUID, List<Interval>> roomOccupancy) {
        List<Interval> booked = roomOccupancy.getOrDefault(room.getRoomId(), List.of());
        return wantedIntervals.stream()
                .filter(wanted -> booked.stream().noneMatch(wanted::overlaps))
                .count();
    }

    private static Interval interval(LocalDate date, Shift shift) {
        LocalDateTime start = date.atTime(shift.getStartTime());
        LocalDateTime end = date.plusDays(shift.getEndTime().isAfter(shift.getStartTime()) ? 0 : 1)
                .atTime(shift.getEndTime());
        return new Interval(start, end);
    }

    private List<DoctorCandidate> buildDoctorCandidates(List<Doctor> doctors) {
        List<DoctorCandidate> candidates = new ArrayList<>();
        for (Doctor doctor : doctors) {
            if (doctor.getDepartment() == null) {
                continue;
            }
            if (doctor.getMonthlyTargetHours() < 0) {
                throw new BusinessException("Negative monthly target");
            }
            candidates.add(new DoctorCandidate(
                    doctor.getUserId(),
                    doctor.getDepartment().getDepartmentId(),
                    Math.multiplyExact(doctor.getMonthlyTargetHours(), 60),
                    true));
        }
        return candidates;
    }

    @Override
    @Transactional
    public Void acceptSchedule(UUID scheduleId, UUID scopeDepartmentId) {
        ScheduleGeneration generation = generationRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_GENERATION_NOT_FOUND));
        assertDepartmentScope(generation, scopeDepartmentId);

        if (generation.getStatus() != GenerationStatus.GENERATED) {
            throw new AppException(ErrorCode.SCHEDULE_GENERATION_NOT_GENERATED_TYPE);
        }

        List<ScheduleAssignment> schedules = scheduleRepository.findByGenerationId(generation.getId());
        for (ScheduleAssignment schedule : schedules) {
            schedule.setStatus(AssignmentStatus.PUBLISHED);
        }
        scheduleRepository.saveAll(schedules);

        generation.setStatus(GenerationStatus.PUBLISHED);
        generationRepository.save(generation);
        return null;
    }

    @Override
    @Transactional
    public Void cancelScheduleGeneration(UUID scheduleId, UUID scopeDepartmentId) {
        ScheduleGeneration generation = generationRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_GENERATION_NOT_FOUND));
        assertDepartmentScope(generation, scopeDepartmentId);

        if (generation.getStatus() == GenerationStatus.CANCELLED) {
            return null; // Idempotent: already cancelled
        }
        if (generation.getStatus() != GenerationStatus.GENERATED
                && generation.getStatus() != GenerationStatus.PUBLISHED) {
            throw new BusinessException(
                    "Only generated or published schedules can be cancelled");
        }
        generation.setStatus(GenerationStatus.CANCELLED);
        generationRepository.save(generation);
        scheduleRepository.deleteByGeneration_Id(scheduleId);
        violationRepository.deleteByGeneration_Id(scheduleId);
        summaryRepository.deleteByGeneration_Id(scheduleId);
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduleGenerationResponse> getAllSchedule(UUID scopeDepartmentId) {
        List<ScheduleGeneration> generations = scopeDepartmentId != null
                ? generationRepository.findByDepartmentIdWithDepartmentOrderByStartedAtDesc(scopeDepartmentId)
                : generationRepository.findAllWithDepartmentOrderByStartedAtDesc();
        return generations.stream()
                .map(scheduleGenerationMapper::toScheduleGenerationResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ScheduleGenerationDetailResponse getScheduleGenerationDetail(UUID scheduleId, UUID scopeDepartmentId) {
        ScheduleGeneration generation = generationRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_GENERATION_NOT_FOUND));
        assertDepartmentScope(generation, scopeDepartmentId);

        List<ScheduleSummary> summaries = summaryRepository.findByGenerationIdWithDoctor(scheduleId);
        List<ScheduleViolation> violations = violationRepository.findByGenerationIdWithDoctor(scheduleId);
        List<ScheduleAssignment> assignments = scheduleRepository.findByGenerationIdWithDetails(scheduleId);

        return new ScheduleGenerationDetailResponse(
                scheduleGenerationMapper.toScheduleGenerationResponse(generation),
                scheduleGenerationMapper.toScheduleSummaryResponseList(summaries),
                scheduleGenerationMapper.toScheduleViolationResponseList(violations),
                scheduleAssignmentMapper.toScheduleAssignmentResponseList(assignments)
        );
    }

    private void assertDepartmentScope(ScheduleGeneration generation, UUID scopeDepartmentId) {
        if (scopeDepartmentId == null) {
            return;
        }
        if (generation.getDepartment() == null
                || !scopeDepartmentId.equals(generation.getDepartment().getDepartmentId())) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
    }
}
