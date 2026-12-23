package com.example.HospitalBE.schedule.solver.service.implement;

import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.google.ortools.Loader;
import com.google.ortools.sat.*;
import org.springframework.stereotype.Component;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Component
public class OrToolsScheduleSolver implements ScheduleSolver {
    private static final int MAX_SHIFTS_PER_DAY = 2;
    private static final double MAX_SOLVE_SECONDS = 30;

    // Hierarchical objective weights:
    // 1. Primary: maximize total assigned working minutes up to each doctor's monthly target.
    // 2. Coverage: fill active clinic rooms per (department, date, shift) and avoid empty shifts.
    // 3. Weekly fairness: ensure every active doctor works every week and balance hours proportionally.
    // 4. Daily smoothness: prefer 1 shift/day across more days over cramming 2 shifts into fewer days.
    private static final long W_ASSIGNED_MINUTE = 1_000L;
    private static final long W_ROOM_COVERED_MINUTE = 250L;
    private static final long W_SHIFT_ACTIVE_BONUS = 15_000L;
    private static final long W_WEEK_PRESENCE_BONUS = 25_000L;
    private static final long W_WEEK_DEVIATION_MINUTE = 120L;
    private static final long W_ACTIVE_DAY_BONUS = 2_000L;

    private record Candidate(
            UUID doctorId,
            UUID departmentId,
            LocalDate date,
            ShiftDefinition shift,
            BoolVar var,
            boolean blockedByExisting
    ) {}

    private record DeptDateShiftKey(UUID departmentId, LocalDate date, UUID shiftId) {}

    private record Interval(LocalDateTime start, LocalDateTime end) {
        boolean overlaps(Interval other) {
            return start.isBefore(other.end) && other.start.isBefore(end);
        }
    }

    @Override
    public ScheduleSolverResult solve(ScheduleSolverInput input) {
        if (input == null || input.startDate() == null || input.endDate() == null
                || input.startDate().isAfter(input.endDate())) {
            return invalid("Invalid schedule period");
        }
        if (input.doctors() == null || input.doctors().isEmpty()
                || input.shifts() == null || input.shifts().isEmpty()) {
            return invalid("Doctors and active shifts are required");
        }
        List<ExistingAssignment> existing = input.existingAssignments() == null
                ? List.of() : input.existingAssignments();

        Map<UUID, DoctorCandidate> doctorMap = new LinkedHashMap<>();
        for (DoctorCandidate doctor : input.doctors()) {
            if (doctor == null || doctor.doctorId() == null || doctor.departmentId() == null
                    || doctor.monthlyTargetMinutes() < 0
                    || doctorMap.putIfAbsent(doctor.doctorId(), doctor) != null) {
                return invalid("Invalid or duplicate doctor");
            }
        }

        Map<UUID, ShiftDefinition> shiftMap = new LinkedHashMap<>();
        int shiftGcdMinutes = 0;
        for (ShiftDefinition shift : input.shifts()) {
            if (shift == null || shift.shiftId() == null || shift.startTime() == null
                    || shift.endTime() == null || shift.durationMinutes() <= 0
                    || shiftMap.putIfAbsent(shift.shiftId(), shift) != null || !validDuration(shift)) {
                return invalid("Invalid or duplicate active shift definition");
            }
            shiftGcdMinutes = shiftGcdMinutes == 0
                    ? shift.durationMinutes()
                    : gcd(shiftGcdMinutes, shift.durationMinutes());
        }
        int unitMinutes = Math.max(1, shiftGcdMinutes);

        Map<UUID, List<ExistingAssignment>> existingByDoctor = new HashMap<>();
        for (ExistingAssignment assignment : existing) {
            if (assignment == null || assignment.doctorId() == null || assignment.workDate() == null
                    || assignment.shiftId() == null || assignment.startTime() == null
                    || assignment.endTime() == null || assignment.workingMinutes() <= 0
                    || !validDuration(assignment.startTime(), assignment.endTime(), assignment.overnight(), assignment.workingMinutes())) {
                return invalid("Existing assignment has missing or invalid shift times");
            }
            if (doctorMap.containsKey(assignment.doctorId())) {
                existingByDoctor.computeIfAbsent(assignment.doctorId(), k -> new ArrayList<>()).add(assignment);
            }
        }

        // Validate existing records rather than silently allowing inconsistent manual schedules.
        for (Map.Entry<UUID, List<ExistingAssignment>> entry : existingByDoctor.entrySet()) {
            List<ExistingAssignment> assignments = entry.getValue();
            for (int i = 0; i < assignments.size(); i++) {
                for (int j = i + 1; j < assignments.size(); j++) {
                    if (interval(assignments.get(i)).overlaps(interval(assignments.get(j)))) {
                        return invalid("Existing assignments overlap for doctor " + entry.getKey());
                    }
                }
            }
        }

        // Count active rooms per department for soft room-coverage optimization.
        Map<UUID, Integer> activeRoomsByDept = new HashMap<>();
        if (input.rooms() != null) {
            Set<UUID> seenRoomIds = new HashSet<>();
            for (RoomInput room : input.rooms()) {
                if (room != null && room.roomId() != null && room.departmentId() != null
                        && room.status() == RoomStatus.ACTIVE && seenRoomIds.add(room.roomId())) {
                    activeRoomsByDept.merge(room.departmentId(), 1, Integer::sum);
                }
            }
        }

        Loader.loadNativeLibraries();
        CpModel model = new CpModel();
        LinearExprBuilder objective = LinearExpr.newBuilder();

        List<LocalDate> allDates = input.startDate().datesUntil(input.endDate().plusDays(1)).toList();
        List<LocalDate> workingDates = allDates.stream()
                .filter(date -> date.getDayOfWeek() != DayOfWeek.SUNDAY)
                .filter(date -> input.shifts().stream().anyMatch(shift -> !touchesSunday(interval(date, shift))))
                .toList();

        // Group working dates into Monday-anchored calendar weeks for proportional weekly balancing.
        Map<LocalDate, Set<LocalDate>> weekBuckets = new LinkedHashMap<>();
        for (LocalDate date : workingDates) {
            LocalDate weekMonday = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            weekBuckets.computeIfAbsent(weekMonday, ignored -> new LinkedHashSet<>()).add(date);
        }
        int totalWorkingDays = workingDates.size();

        List<Candidate> all = new ArrayList<>();
        Map<UUID, List<Candidate>> byDoctor = new HashMap<>();
        Map<DeptDateShiftKey, List<Candidate>> byDeptDateShift = new LinkedHashMap<>();

        for (DoctorCandidate doctor : input.doctors()) {
            if (!doctor.active()) continue;
            List<ExistingAssignment> old = existingByDoctor.getOrDefault(doctor.doctorId(), List.of());
            List<Candidate> candidates = new ArrayList<>();

            for (LocalDate date : allDates) {
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) continue;
                for (ShiftDefinition shift : input.shifts()) {
                    // Sunday rest means no work during Sunday, including Saturday overnight.
                    Interval candidateInterval = interval(date, shift);
                    if (touchesSunday(candidateInterval)) continue;

                    boolean blocked = old.stream().anyMatch(e -> candidateInterval.overlaps(interval(e)));
                    BoolVar variable = model.newBoolVar("work_" + doctor.doctorId() + "_" + date + "_" + shift.shiftId());
                    if (blocked) {
                        model.addEquality(variable, 0);
                    }

                    Candidate candidate = new Candidate(
                            doctor.doctorId(),
                            doctor.departmentId(),
                            date,
                            shift,
                            variable,
                            blocked
                    );
                    candidates.add(candidate);
                    all.add(candidate);
                    byDeptDateShift.computeIfAbsent(
                            new DeptDateShiftKey(doctor.departmentId(), date, shift.shiftId()),
                            ignored -> new ArrayList<>()
                    ).add(candidate);
                }
            }
            byDoctor.put(doctor.doctorId(), candidates);
        }

        // Per-doctor hard constraints + weekly & daily distribution soft terms.
        for (DoctorCandidate doctor : input.doctors()) {
            if (!doctor.active()) continue;
            List<Candidate> candidates = byDoctor.getOrDefault(doctor.doctorId(), List.of());
            List<ExistingAssignment> old = existingByDoctor.getOrDefault(doctor.doctorId(), List.of());

            // 1. Non-overlapping shifts (only adjacent dates <= 1 day apart can possibly overlap).
            for (int i = 0; i < candidates.size(); i++) {
                Candidate c1 = candidates.get(i);
                if (c1.blockedByExisting()) continue;
                Interval i1 = interval(c1.date(), c1.shift());
                for (int j = i + 1; j < candidates.size(); j++) {
                    Candidate c2 = candidates.get(j);
                    if (c2.blockedByExisting()) continue;
                    if (Math.abs(ChronoUnit.DAYS.between(c1.date(), c2.date())) > 1) continue;
                    if (i1.overlaps(interval(c2.date(), c2.shift()))) {
                        model.addLessOrEqual(LinearExpr.newBuilder()
                                .addTerm(c1.var(), 1)
                                .addTerm(c2.var(), 1), 1);
                    }
                }
            }

            // Group available (unblocked) candidates by date for daily caps and smoothness.
            Map<LocalDate, List<Candidate>> availByDate = new HashMap<>();
            for (Candidate c : candidates) {
                if (!c.blockedByExisting()) {
                    availByDate.computeIfAbsent(c.date(), ignored -> new ArrayList<>()).add(c);
                }
            }

            // 2. Daily max shifts constraint + soft preference for spreading shifts across distinct days.
            int maxPossibleNewMinutes = 0;
            for (LocalDate date : allDates) {
                long oldCount = old.stream().filter(e -> e.workDate().equals(date)).count();
                if (oldCount > MAX_SHIFTS_PER_DAY) {
                    return invalid("More than two existing shifts on " + date + " for doctor " + doctor.doctorId());
                }
                int remainingDailySlots = (int) (MAX_SHIFTS_PER_DAY - oldCount);
                List<Candidate> dayCandidates = availByDate.getOrDefault(date, List.of());
                if (!dayCandidates.isEmpty()) {
                    LinearExprBuilder daily = LinearExpr.newBuilder();
                    for (Candidate candidate : dayCandidates) {
                        daily.addTerm(candidate.var(), 1);
                    }
                    model.addLessOrEqual(daily, remainingDailySlots);

                    if (remainingDailySlots > 0) {
                        maxPossibleNewMinutes += dayCandidates.stream()
                                .mapToInt(c -> c.shift().durationMinutes())
                                .boxed()
                                .sorted(Comparator.reverseOrder())
                                .limit(remainingDailySlots)
                                .mapToInt(Integer::intValue)
                                .sum();
                    }

                    if (oldCount == 0 && dayCandidates.size() >= 2 && doctor.monthlyTargetMinutes() > 0) {
                        BoolVar workedDay = model.newBoolVar("day_" + doctor.doctorId() + "_" + date);
                        LinearExprBuilder dayPresence = LinearExpr.newBuilder();
                        for (Candidate c : dayCandidates) {
                            dayPresence.addTerm(c.var(), 1);
                        }
                        model.addLessOrEqual(LinearExpr.term(workedDay, 1), dayPresence);
                        objective.addTerm(workedDay, W_ACTIVE_DAY_BONUS);
                    }
                }
            }

            // 3. Monthly target upper bound.
            List<ExistingAssignment> inPeriodExisting = old.stream()
                    .filter(e -> !e.workDate().isBefore(input.startDate()) && !e.workDate().isAfter(input.endDate()))
                    .toList();
            int existingMinutes = inPeriodExisting.stream()
                    .mapToInt(ExistingAssignment::workingMinutes)
                    .sum();
            int remaining = Math.max(0, doctor.monthlyTargetMinutes() - existingMinutes);
            LinearExprBuilder monthly = LinearExpr.newBuilder();
            for (Candidate candidate : candidates) {
                monthly.addTerm(candidate.var(), candidate.shift().durationMinutes());
            }
            model.addLessOrEqual(monthly, remaining);

            // 4. Weekly proportional balancing & every-week presence soft constraints.
            int effectiveTarget = Math.min(doctor.monthlyTargetMinutes(), existingMinutes + maxPossibleNewMinutes);
            if (effectiveTarget > 0 && totalWorkingDays > 0) {
                int weekIdx = 0;
                for (Map.Entry<LocalDate, Set<LocalDate>> weekEntry : weekBuckets.entrySet()) {
                    LocalDate weekMonday = weekEntry.getKey();
                    Set<LocalDate> weekDates = weekEntry.getValue();

                    List<Candidate> weekCandidates = candidates.stream()
                            .filter(c -> !c.blockedByExisting() && weekDates.contains(c.date()))
                            .toList();

                    int existingWeekMinutes = inPeriodExisting.stream()
                            .filter(e -> e.workDate()
                                    .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                                    .equals(weekMonday))
                            .mapToInt(ExistingAssignment::workingMinutes)
                            .sum();

                    // Reward having at least 1 shift in each calendar week when possible.
                    if (existingWeekMinutes == 0 && !weekCandidates.isEmpty()) {
                        BoolVar activeWeek = model.newBoolVar("wk_active_" + doctor.doctorId() + "_" + weekIdx);
                        LinearExprBuilder weekCount = LinearExpr.newBuilder();
                        for (Candidate c : weekCandidates) {
                            weekCount.addTerm(c.var(), 1);
                        }
                        model.addLessOrEqual(LinearExpr.term(activeWeek, 1), weekCount);
                        objective.addTerm(activeWeek, W_WEEK_PRESENCE_BONUS);
                    }

                    // Snap the ideal weekly target band to achievable shift-granularity units
                    // (e.g. 240-min shift blocks) so variable domains stay tiny and LP bounds are tight.
                    double exactIdealUnits = Math.max(0.0,
                            ((double) effectiveTarget * weekDates.size() / totalWorkingDays - existingWeekMinutes)
                                    / unitMinutes);
                    int lowIdealUnits = (int) Math.floor(exactIdealUnits);
                    int highIdealUnits = (int) Math.ceil(exactIdealUnits);
                    int maxWeekNewUnits = weekCandidates.stream()
                            .mapToInt(c -> c.shift().durationMinutes() / unitMinutes)
                            .sum();

                    if (lowIdealUnits > 0 && !weekCandidates.isEmpty()) {
                        IntVar underWeekUnits = model.newIntVar(0, lowIdealUnits,
                                "wk_under_" + doctor.doctorId() + "_" + weekIdx);
                        // underWeekUnits + sum(c.var * durUnits) >= lowIdealUnits
                        LinearExprBuilder underExpr = LinearExpr.newBuilder().addTerm(underWeekUnits, 1);
                        for (Candidate c : weekCandidates) {
                            underExpr.addTerm(c.var(), c.shift().durationMinutes() / unitMinutes);
                        }
                        model.addGreaterOrEqual(underExpr, lowIdealUnits);
                        objective.addTerm(underWeekUnits, -W_WEEK_DEVIATION_MINUTE * unitMinutes);
                    }

                    if (maxWeekNewUnits > highIdealUnits && !weekCandidates.isEmpty()) {
                        int maxExcessUnits = maxWeekNewUnits - highIdealUnits;
                        IntVar overWeekUnits = model.newIntVar(0, maxExcessUnits,
                                "wk_over_" + doctor.doctorId() + "_" + weekIdx);
                        // overWeekUnits - sum(c.var * durUnits) >= -highIdealUnits
                        LinearExprBuilder overExpr = LinearExpr.newBuilder().addTerm(overWeekUnits, 1);
                        for (Candidate c : weekCandidates) {
                            overExpr.addTerm(c.var(), -(c.shift().durationMinutes() / unitMinutes));
                        }
                        model.addGreaterOrEqual(overExpr, -highIdealUnits);
                        objective.addTerm(overWeekUnits, -W_WEEK_DEVIATION_MINUTE * unitMinutes);
                    }

                    weekIdx++;
                }
            }
        }

        // Primary objective: maximize assigned working minutes.
        for (Candidate candidate : all) {
            if (!candidate.blockedByExisting()) {
                objective.addTerm(candidate.var(), W_ASSIGNED_MINUTE * candidate.shift().durationMinutes());
            }
        }

        // Department-level shift & room coverage soft objectives.
        for (Map.Entry<DeptDateShiftKey, List<Candidate>> entry : byDeptDateShift.entrySet()) {
            DeptDateShiftKey key = entry.getKey();
            List<Candidate> slotCandidates = entry.getValue().stream()
                    .filter(c -> !c.blockedByExisting())
                    .toList();
            if (slotCandidates.isEmpty()) continue;

            ShiftDefinition shift = shiftMap.get(key.shiftId());
            Interval slotInterval = interval(key.date(), shift);

            // Count active doctors in this department already working an overlapping existing shift.
            int existingDeptDoctorsOnSlot = 0;
            for (DoctorCandidate doc : input.doctors()) {
                if (!doc.active() || !key.departmentId().equals(doc.departmentId())) continue;
                boolean alreadyWorking = existingByDoctor.getOrDefault(doc.doctorId(), List.of()).stream()
                        .anyMatch(e -> slotInterval.overlaps(interval(e)));
                if (alreadyWorking) {
                    existingDeptDoctorsOnSlot++;
                }
            }

            LinearExprBuilder slotDoctorsSum = LinearExpr.newBuilder();
            for (Candidate c : slotCandidates) {
                slotDoctorsSum.addTerm(c.var(), 1);
            }

            // Bonus for ensuring at least 1 doctor covers this shift in the department.
            if (existingDeptDoctorsOnSlot == 0) {
                BoolVar shiftCovered = model.newBoolVar(
                        "cov_" + key.departmentId() + "_" + key.date() + "_" + key.shiftId());
                model.addLessOrEqual(LinearExpr.term(shiftCovered, 1), slotDoctorsSum);
                objective.addTerm(shiftCovered, W_SHIFT_ACTIVE_BONUS);
            }

            // Bonus for filling available active rooms of the department on this shift.
            int deptRooms = activeRoomsByDept.getOrDefault(key.departmentId(), 0);
            int availRooms = Math.max(0, deptRooms - existingDeptDoctorsOnSlot);
            if (availRooms > 0) {
                int upperBound = Math.min(availRooms, slotCandidates.size());
                IntVar coveredRooms = model.newIntVar(0, upperBound,
                        "rm_" + key.departmentId() + "_" + key.date() + "_" + key.shiftId());
                model.addLessOrEqual(LinearExpr.term(coveredRooms, 1), slotDoctorsSum);
                objective.addTerm(coveredRooms, W_ROOM_COVERED_MINUTE * shift.durationMinutes());
            }
        }

        model.maximize(objective);

        CpSolver solver = new CpSolver();
        solver.getParameters().setMaxTimeInSeconds(MAX_SOLVE_SECONDS);
        solver.getParameters().setNumSearchWorkers(1);
        solver.getParameters().setLinearizationLevel(2);
        CpSolverStatus status = solver.solve(model);
        if (status != CpSolverStatus.OPTIMAL && status != CpSolverStatus.FEASIBLE) {
            return new ScheduleSolverResult(List.of(), List.of(), false, status.name(),
                    "Solver did not find a feasible solution");
        }

        List<WorkingAssignment> generated = new ArrayList<>();
        Map<UUID, Integer> generatedMinutes = new HashMap<>();
        for (Candidate candidate : all) {
            if (!candidate.blockedByExisting() && solver.booleanValue(candidate.var())) {
                DoctorCandidate doctor = doctorMap.get(candidate.doctorId());
                generated.add(new WorkingAssignment(candidate.doctorId(), doctor.departmentId(),
                        candidate.shift().shiftId(), candidate.date()));
                generatedMinutes.merge(candidate.doctorId(), candidate.shift().durationMinutes(), Integer::sum);
            }
        }

        List<DoctorWorkload> workloads = new ArrayList<>();
        for (DoctorCandidate doctor : input.doctors()) {
            if (!doctor.active()) continue;
            int existingMinutes = existingByDoctor.getOrDefault(doctor.doctorId(), List.of()).stream()
                    .filter(e -> !e.workDate().isBefore(input.startDate()) && !e.workDate().isAfter(input.endDate()))
                    .mapToInt(ExistingAssignment::workingMinutes).sum();
            workloads.add(new DoctorWorkload(doctor.doctorId(), doctor.monthlyTargetMinutes(),
                    existingMinutes + generatedMinutes.getOrDefault(doctor.doctorId(), 0)));
        }
        return new ScheduleSolverResult(generated, workloads, true, status.name(), null);
    }

    private static Interval interval(LocalDate date, ShiftDefinition shift) {
        return interval(date, shift.startTime(), shift.endTime(), shift.overnight());
    }

    private static Interval interval(ExistingAssignment assignment) {
        return interval(assignment.workDate(), assignment.startTime(), assignment.endTime(), assignment.overnight());
    }

    private static Interval interval(LocalDate date, LocalTime start, LocalTime end, boolean overnight) {
        LocalDateTime from = date.atTime(start);
        LocalDateTime to = date.plusDays(overnight ? 1 : 0).atTime(end);
        return new Interval(from, to);
    }

    private static boolean validDuration(ShiftDefinition shift) {
        return validDuration(shift.startTime(), shift.endTime(), shift.overnight(), shift.durationMinutes());
    }

    private static boolean validDuration(LocalTime start, LocalTime end, boolean overnight, int minutes) {
        long elapsed = Duration.between(LocalDate.now().atTime(start),
                LocalDate.now().plusDays(overnight ? 1 : 0).atTime(end)).toMinutes();
        return elapsed > 0 && elapsed <= 24 * 60 && minutes <= elapsed;
    }

    private static boolean touchesSunday(Interval interval) {
        LocalDate date = interval.start().toLocalDate();
        while (!date.atStartOfDay().isAfter(interval.end())) {
            if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
                Interval sunday = new Interval(date.atStartOfDay(), date.plusDays(1).atStartOfDay());
                if (interval.overlaps(sunday)) return true;
            }
            date = date.plusDays(1);
        }
        return false;
    }

    private static int gcd(int a, int b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b != 0) {
            int t = a % b;
            a = b;
            b = t;
        }
        return a;
    }

    private static ScheduleSolverResult invalid(String message) {
        return new ScheduleSolverResult(List.of(), List.of(), false, "INVALID_INPUT", message);
    }
}
