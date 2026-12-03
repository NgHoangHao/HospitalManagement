package com.example.HospitalBE.schedule.generation.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.exception.BusinessException;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.schedule.generation.entity.*;
import com.example.HospitalBE.user.enums.UserStatus;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.schedule.generation.dto.request.GenerateScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationDetailResponse;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleGenerationResponse;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.enums.GenerationStatus;
import com.example.HospitalBE.schedule.generation.enums.ViolationType;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleAssignmentMapper;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleGenerationMapper;
import com.example.HospitalBE.schedule.generation.repository.ScheduleGenerationRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleSummaryRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleViolationRepository;
import com.example.HospitalBE.schedule.generation.service.ScheduleGenerationService;
import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.enums.ShiftType;
import com.example.HospitalBE.shift.repository.ShiftRepository;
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

    private record RoomBooking(UUID roomId, Interval interval) {
    }

    @Override
    public ScheduleGenerationResponse generateSchedule(GenerateScheduleRequest request, UUID scopeDepartmentId) {
        if (request == null) {
            throw new BusinessException("Request is required");
        }
        YearMonth month = YearMonth.of(request.year(), request.month());
        TransactionTemplate tx = new TransactionTemplate(transactionManager);

        UUID generationId = Objects.requireNonNull(tx.execute(status -> {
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
            return Objects.requireNonNull(
                    tx.execute(status -> generateInTransaction(generationId, month, scopeDepartmentId)));
        } catch (Exception exception) {
            String message = exception.getMessage() == null ? exception.getClass().getSimpleName()
                    : exception.getMessage();
            try {
                tx.executeWithoutResult(status -> {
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

    private ScheduleGenerationResponse generateInTransaction(
            UUID generationId,
            YearMonth month,
            UUID scopeDepartmentId) {
        ScheduleGeneration generation = generationRepository.findById(generationId).orElseThrow();
        List<Doctor> doctors = scopeDepartmentId != null
                ? doctorRepository.findByUserStatusAndDepartmentId(UserStatus.ACTIVE, scopeDepartmentId)
                : doctorRepository.findByUser_Status(UserStatus.ACTIVE);
        if (scopeDepartmentId != null) {
            doctors = doctors.stream()
                    .filter(d -> d.getDepartment() != null
                            && scopeDepartmentId.equals(d.getDepartment().getDepartmentId()))
                    .toList();
        }
        if (doctors.isEmpty()) throw new AppException(ErrorCode.DOCTOR_ACTIVE_NOT_FOUND);
        List<Shift> shifts = shiftRepository.findByActiveTrueAndTypeInOrderByStartTimeAsc(
                List.of(ShiftType.MORNING, ShiftType.AFTERNOON));
        if (shifts.isEmpty()) throw new AppException(ErrorCode.SHIFT_ACTIVE_NOT_FOUND);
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
        if (candidates.isEmpty()) throw new BusinessException("No active doctors with departments");
        Map<UUID, Doctor> doctorById = doctors.stream().collect(Collectors.toMap(Doctor::getUserId, d -> d));
        Map<UUID, Shift> shiftById = shifts.stream().collect(Collectors.toMap(Shift::getShiftId, s -> s));
        generation.setTotalDoctors(candidates.size());
        generation.setTargetMinutes(candidates.stream().mapToInt(DoctorCandidate::monthlyTargetMinutes).sum());

        // Include previous day for overnight doctor/room conflicts. No future-day start is needed
        // because generated shifts never start beyond the end of the month.
        LocalDate windowStart = month.atDay(1).minusDays(1);
        LocalDate windowEnd = month.atEndOfMonth();
        List<ScheduleAssignment> existing = (scopeDepartmentId != null
                ? scheduleRepository.findActiveByDepartmentOrDoctorsAndWorkDateBetween(
                        scopeDepartmentId, doctorById.keySet(), windowStart, windowEnd)
                : scheduleRepository.findByWorkDateBetween(windowStart, windowEnd))
                .stream()
                .filter(a -> a.getStatus() != AssignmentStatus.CANCELLED)
                .toList();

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

        ScheduleSolverResult result = scheduleSolver.solve(new ScheduleSolverInput(
                month.atDay(1), month.atEndOfMonth(), candidates,
                scheduleGenerationMapper.toShiftDefinitionList(shifts),
                scheduleGenerationMapper.toRoomInputList(rooms), existingDto));
        if (!result.feasible()) {
            throw new BusinessException(result.errorMessage() == null ? result.solverStatus() : result.errorMessage());
        }

        // Map<UUID, List<Room>> roomsByDepartment = rooms.stream()
        //         .filter(r -> r.getDepartment() != null && r.getStatus() == RoomStatus.ACTIVE)
        //         .collect(Collectors.groupingBy(r -> r.getDepartment().getDepartmentId()));
        // Map<UUID, List<Interval>> roomOccupancy = new HashMap<>();
        // for (ScheduleAssignment assignment : existing) {
        //     if (assignment.getRoom() == null) continue;
        //     Interval interval = interval(assignment.getWorkDate(), assignment.getShift());
        //     roomOccupancy.computeIfAbsent(assignment.getRoom().getRoomId(), k -> new ArrayList<>()).add(interval);
        // }

        // List<ScheduleAssignment> generated = new ArrayList<>();
        // for (WorkingAssignment assignment : result.assignments()) {
        //     Doctor doctor = doctorById.get(assignment.doctorId());
        //     Shift shift = shiftById.get(assignment.shiftId());
        //     if (doctor == null || shift == null || doctor.getDepartment() == null ||
        //             !doctor.getDepartment().getDepartmentId().equals(assignment.departmentId())) {
        //         throw new BusinessException("Solver returned invalid doctor, department, or shift");
        //     }
        //     Interval wanted = interval(assignment.workDate(), shift);
        //     Room selectedRoom = null;
        //     for (Room room : roomsByDepartment.getOrDefault(assignment.departmentId(), List.of())) {
        //         if (hasRoomCapacity(roomOccupancy.getOrDefault(room.getRoomId(), List.of()), wanted, room.getCapacity())) {
        //             selectedRoom = room;
        //             roomOccupancy.computeIfAbsent(room.getRoomId(), k -> new ArrayList<>()).add(wanted);
        //             break;
        //         }
        //     }
        //     generated.add(ScheduleAssignment.builder()
        //             .generation(generation).doctor(doctor).department(doctor.getDepartment())
        //             .shift(shift).room(selectedRoom).workDate(assignment.workDate())
        //             .workingMinutes(shift.getDurationMinutes()).overtime(false)
        //             .assignmentType(selectedRoom == null ? AssignmentType.HOSPITAL_DUTY : AssignmentType.ROOM_ASSIGNED)
        //             .status(AssignmentStatus.GENERATED).build());
        // }
        // scheduleRepository.saveAll(generated);

        // Map<UUID, List<ScheduleAssignment>> generatedByDoctor = generated.stream()
        //         .collect(Collectors.groupingBy(a -> a.getDoctor().getUserId()));
        // List<ScheduleSummary> summaries = new ArrayList<>();
        // List<ScheduleViolation> violations = new ArrayList<>();
        // for (DoctorWorkload workload : result.workloads()) {
        //     Doctor doctor = doctorById.get(workload.doctorId());
        //     if (doctor == null) throw new BusinessException("Unknown doctor in solver workload");
        //     List<ScheduleAssignment> doctorGenerated = generatedByDoctor.getOrDefault(workload.doctorId(), List.of());
        //     int roomMinutes = doctorGenerated.stream().filter(a -> a.getRoom() != null)
        //             .mapToInt(ScheduleAssignment::getWorkingMinutes).sum();
        //     int hospitalMinutes = doctorGenerated.stream().filter(a -> a.getRoom() == null)
        //             .mapToInt(ScheduleAssignment::getWorkingMinutes).sum();
        //     summaries.add(ScheduleSummary.builder().generation(generation).doctor(doctor)
        //             .targetMinutes(workload.targetMinutes()).assignedMinutes(workload.assignedMinutes())
        //             .shortageMinutes(workload.shortageMinutes()).roomAssignedMinutes(roomMinutes)
        //             .hospitalDutyMinutes(hospitalMinutes).targetFulfilled(workload.shortageMinutes() == 0).build());
        //     if (workload.shortageMinutes() > 0) {
        //         violations.add(ScheduleViolation.builder().generation(generation).doctor(doctor)
        //                 .type(ViolationType.TARGET_SHORTAGE).minutes(workload.shortageMinutes())
        //                 .message("Doctor will not reach monthly target").build());
        //     }
        // }
        // summaryRepository.saveAll(summaries);
        // violationRepository.saveAll(violations);
        // generation.setAssignedMinutes(result.workloads().stream().mapToInt(DoctorWorkload::assignedMinutes).sum());
        // generation.setShortageMinutes(result.workloads().stream().mapToInt(DoctorWorkload::shortageMinutes).sum());
        // generation.setStatus(GenerationStatus.GENERATED);
        // generation.setCompletedAt(LocalDateTime.now());

        List<ScheduleAssignment> generated = assignRoomsAndBuildAssignments(generation, result.assignments(), existing, doctorById, shiftById, rooms);

        scheduleRepository.saveAll(generated);

        Map<UUID, List<ScheduleAssignment>> generatedByDoctor = generated.stream()
                .collect(Collectors.groupingBy(a -> a.getDoctor().getUserId()));

        List<ScheduleSummary> summaries = new ArrayList<>();
        List<ScheduleViolation> violations = new ArrayList<>();

         for (DoctorWorkload workload : result.workloads()) {
            Doctor doctor = doctorById.get(workload.doctorId());
            if (doctor == null) {
                throw new BusinessException("Unknown doctor in solver workload");
            }

            List<ScheduleAssignment> doctorGenerated =
                    generatedByDoctor.getOrDefault(workload.doctorId(), List.of());

            int roomMinutes = doctorGenerated.stream()
                    .filter(assignment -> assignment.getRoom() != null)
                    .mapToInt(ScheduleAssignment::getWorkingMinutes)
                    .sum();

            int hospitalMinutes = doctorGenerated.stream()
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
     * Assigns one room to each doctor for all assignments generated in this run.
     *
     * Rules:
     * - Room must be active and belong to the doctor's department.
     * - A room can only be used by one doctor at an overlapping time.
     * - Room.capacity is intentionally ignored.
     * - If the doctor already has a room in existing schedules, reuse that room.
     * - If no single room is available for all generated shifts, use HOSPITAL_DUTY
     * for all generated shifts of that doctor.
     */
    private List<ScheduleAssignment> assignRoomsAndBuildAssignments(
            ScheduleGeneration generation,
            List<WorkingAssignment> workingAssignments,
            List<ScheduleAssignment> existingAssignments,
            Map<UUID, Doctor> doctorById,
            Map<UUID, Shift> shiftById,
            List<Room> activeRooms) {
        Map<UUID, List<Room>> roomsByDepartment = activeRooms.stream()
                .filter(room -> room.getDepartment() != null
                        && room.getStatus() == RoomStatus.ACTIVE)
                .collect(Collectors.groupingBy(
                        room -> room.getDepartment().getDepartmentId()));

        Set<UUID> activeRoomIds = activeRooms.stream()
                .filter(room -> room.getDepartment() != null
                        && room.getStatus() == RoomStatus.ACTIVE)
                .map(Room::getRoomId)
                .collect(Collectors.toSet());

        // Existing room bookings prevent another doctor from using the same
        // room during an overlapping interval.
        Map<UUID, List<Interval>> roomOccupancy = new HashMap<>();

        for (ScheduleAssignment assignment : existingAssignments) {
            if (assignment.getRoom() == null
                    || !activeRoomIds.contains(assignment.getRoom().getRoomId())) {
                continue;
            }

            if (assignment.getShift() == null || assignment.getWorkDate() == null) {
                throw new BusinessException(
                        "Existing room assignment has no shift or work date");
            }

            Interval booked = interval(
                    assignment.getWorkDate(),
                    assignment.getShift());

            roomOccupancy.computeIfAbsent(
                    assignment.getRoom().getRoomId(),
                    ignored -> new ArrayList<>()).add(booked);
        }

        // Find the room already used by each doctor in this generation's scope.
        Map<UUID, Set<UUID>> existingRoomIdsByDoctor = existingAssignments.stream()
                .filter(assignment -> assignment.getRoom() != null
                        && assignment.getDoctor() != null
                        && doctorById.containsKey(assignment.getDoctor().getUserId())
                        && activeRoomIds.contains(assignment.getRoom().getRoomId()))
                .collect(Collectors.groupingBy(
                        assignment -> assignment.getDoctor().getUserId(),
                        Collectors.mapping(
                                assignment -> assignment.getRoom().getRoomId(),
                                Collectors.toSet())));

        for (Map.Entry<UUID, Set<UUID>> entry : existingRoomIdsByDoctor.entrySet()) {
            if (entry.getValue().size() > 1) {
                throw new BusinessException(
                        "Doctor " + entry.getKey()
                                + " already has assignments in multiple rooms");
            }
        }

        Map<UUID, List<WorkingAssignment>> assignmentsByDoctor = workingAssignments.stream()
                .collect(Collectors.groupingBy(
                        WorkingAssignment::doctorId));

        List<ScheduleAssignment> generated = new ArrayList<>();

        for (Map.Entry<UUID, List<WorkingAssignment>> entry : assignmentsByDoctor.entrySet()) {

            UUID doctorId = entry.getKey();
            Doctor doctor = doctorById.get(doctorId);

            if (doctor == null || doctor.getDepartment() == null) {
                throw new BusinessException(
                        "Solver returned an unknown doctor or a doctor without department");
            }

            UUID departmentId = doctor.getDepartment().getDepartmentId();

            List<Interval> wantedIntervals = new ArrayList<>();

            for (WorkingAssignment assignment : entry.getValue()) {
                Shift shift = shiftById.get(assignment.shiftId());

                if (shift == null) {
                    throw new BusinessException(
                            "Solver returned an unknown shift: " + assignment.shiftId());
                }

                if (!departmentId.equals(assignment.departmentId())) {
                    throw new BusinessException(
                            "Solver returned an assignment with an incorrect department");
                }

                wantedIntervals.add(interval(assignment.workDate(), shift));
            }

            List<Room> departmentRooms = roomsByDepartment.getOrDefault(departmentId, List.of());

            Room selectedRoom = null;
            Set<UUID> previousRoomIds = existingRoomIdsByDoctor.getOrDefault(doctorId, Set.of());

            if (!previousRoomIds.isEmpty()) {
                // Keep the doctor's existing room. Do not silently move the
                // doctor to another room if the existing room is unavailable.
                UUID previousRoomId = previousRoomIds.iterator().next();

                selectedRoom = departmentRooms.stream()
                        .filter(room -> room.getRoomId().equals(previousRoomId))
                        .findFirst()
                        .orElse(null);

                if (selectedRoom != null
                        && !isRoomAvailable(
                                selectedRoom,
                                wantedIntervals,
                                roomOccupancy)) {
                    selectedRoom = null;
                }
            } else {
                // A new doctor must get one room that is free for every
                // generated shift, not a different room per shift.
                for (Room room : departmentRooms) {
                    if (isRoomAvailable(room, wantedIntervals, roomOccupancy)) {
                        selectedRoom = room;
                        break;
                    }
                }
            }

            // Reserve the room for every generated shift of this doctor.
            if (selectedRoom != null) {
                roomOccupancy.computeIfAbsent(
                        selectedRoom.getRoomId(),
                        ignored -> new ArrayList<>()).addAll(wantedIntervals);
            }

            for (WorkingAssignment assignment : entry.getValue()) {
                Shift shift = shiftById.get(assignment.shiftId());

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
                                .assignmentType(
                                        selectedRoom == null
                                                ? AssignmentType.HOSPITAL_DUTY
                                                : AssignmentType.ROOM_ASSIGNED)
                                .status(AssignmentStatus.GENERATED)
                                .build());
            }
        }

        return generated;
    }

    private boolean isRoomAvailable(
            Room room,
            List<Interval> wantedIntervals,
            Map<UUID, List<Interval>> roomOccupancy) {
        List<Interval> booked = roomOccupancy.getOrDefault(
                room.getRoomId(),
                List.of());

        return wantedIntervals.stream()
                .noneMatch(wanted -> booked.stream().anyMatch(wanted::overlaps));
    }

    /**
     * Sweep-line capacity check: count the peak concurrent bookings, not total
     * overlaps.
     */
    private static boolean hasRoomCapacity(List<Interval> booked, Interval wanted, int capacity) {
        if (capacity <= 0)
            return false;
        record Edge(LocalDateTime time, int delta) {
        }
        List<Edge> edges = new ArrayList<>();
        for (Interval interval : booked) {
            LocalDateTime from = interval.start().isAfter(wanted.start()) ? interval.start() : wanted.start();
            LocalDateTime to = interval.end().isBefore(wanted.end()) ? interval.end() : wanted.end();
            if (from.isBefore(to)) {
                edges.add(new Edge(from, 1));
                edges.add(new Edge(to, -1));
            }
        }
        edges.sort(Comparator.comparing(Edge::time).thenComparingInt(Edge::delta));
        int occupied = 0;
        for (Edge edge : edges) {
            occupied += edge.delta();
            if (occupied >= capacity)
                return false;
        }
        return true;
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
            if (doctor.getDepartment() == null)
                continue;
            if (doctor.getMonthlyTargetHours() < 0)
                throw new BusinessException("Negative monthly target");
            candidates.add(new DoctorCandidate(doctor.getUserId(), doctor.getDepartment().getDepartmentId(),
                    Math.multiplyExact(doctor.getMonthlyTargetHours(), 60), true));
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

    private void validateExistingAssignments(
            List<WorkingAssignment> generatedAssignments,
            List<ScheduleAssignment> existingAssignments,
            Map<UUID, Shift> shiftMap) {
        for (WorkingAssignment generated : generatedAssignments) {
            Shift generatedShift = shiftMap.get(generated.shiftId());

            if (generatedShift == null) {
                throw new BusinessException(
                        "Generated assignment references an unknown shift");
            }

            for (ScheduleAssignment existing : existingAssignments) {

                // A different doctor cannot conflict with this doctor's time.
                if (!existing.getDoctor().getUserId()
                        .equals(generated.doctorId())) {
                    continue;
                }

                if (!existing.getWorkDate().equals(generated.workDate())) {
                    continue;
                }

                // Ignore cancelled assignments.
                if (existing.getStatus() == AssignmentStatus.CANCELLED) {
                    continue;
                }

                Shift existingShift = existing.getShift();

                boolean overlaps = generatedShift.getStartTime()
                        .isBefore(existingShift.getEndTime())
                        && existingShift.getStartTime()
                                .isBefore(generatedShift.getEndTime());

                if (overlaps) {
                    throw new BusinessException(
                            "Schedule conflict: doctor "
                                    + generated.doctorId()
                                    + " already has an assignment on "
                                    + generated.workDate()
                                    + " during an overlapping shift.");
                }
            }
        }
    }
}
