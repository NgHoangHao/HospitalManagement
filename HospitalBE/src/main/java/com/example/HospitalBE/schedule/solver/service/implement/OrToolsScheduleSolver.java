package com.example.HospitalBE.schedule.solver.service.implement;

import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.google.ortools.Loader;
import com.google.ortools.sat.*;
import org.springframework.stereotype.Component;

import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class OrToolsScheduleSolver implements ScheduleSolver {
    private static final int MAX_SHIFTS_PER_DAY = 2;
    private static final double MAX_SOLVE_SECONDS = 30;

    private record Candidate(UUID doctorId, LocalDate date, ShiftDefinition shift, BoolVar var) {}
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
        Map<UUID, DoctorCandidate> doctorMap = new HashMap<>();
        for (DoctorCandidate doctor : input.doctors()) {
            if (doctor == null || doctor.doctorId() == null || doctor.departmentId() == null
                    || doctor.monthlyTargetMinutes() < 0
                    || doctorMap.putIfAbsent(doctor.doctorId(), doctor) != null) {
                return invalid("Invalid or duplicate doctor");
            }
        }
        Set<UUID> shiftIds = new HashSet<>();
        for (ShiftDefinition shift : input.shifts()) {
            if (shift == null || shift.shiftId() == null || shift.startTime() == null
                    || shift.endTime() == null || shift.durationMinutes() <= 0
                    || !shiftIds.add(shift.shiftId()) || !validDuration(shift)) {
                return invalid("Invalid or duplicate active shift definition");
            }
        }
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
        Loader.loadNativeLibraries();
        CpModel model = new CpModel();
        List<LocalDate> dates = input.startDate().datesUntil(input.endDate().plusDays(1)).toList();
        List<Candidate> all = new ArrayList<>();
        Map<UUID, List<Candidate>> byDoctor = new HashMap<>();
        for (DoctorCandidate doctor : input.doctors()) {
            if (!doctor.active()) continue;
            List<Candidate> candidates = new ArrayList<>();
            for (LocalDate date : dates) {
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) continue;
                for (ShiftDefinition shift : input.shifts()) {
                    // Sunday rest means no work during Sunday, including Saturday overnight.
                    if (touchesSunday(interval(date, shift))) continue;
                    BoolVar variable = model.newBoolVar("work_" + doctor.doctorId() + "_" + date + "_" + shift.shiftId());
                    Candidate candidate = new Candidate(doctor.doctorId(), date, shift, variable);
                    candidates.add(candidate);
                    all.add(candidate);
                }
            }
            byDoctor.put(doctor.doctorId(), candidates);
        }
        for (DoctorCandidate doctor : input.doctors()) {
            if (!doctor.active()) continue;
            List<Candidate> candidates = byDoctor.getOrDefault(doctor.doctorId(), List.of());
            List<ExistingAssignment> old = existingByDoctor.getOrDefault(doctor.doctorId(), List.of());
            for (Candidate candidate : candidates) {
                Interval interval = interval(candidate.date(), candidate.shift());
                if (old.stream().anyMatch(e -> interval.overlaps(interval(e)))) {
                    model.addEquality(candidate.var(), 0);
                }
            }
            for (int i = 0; i < candidates.size(); i++) {
                for (int j = i + 1; j < candidates.size(); j++) {
                    if (interval(candidates.get(i).date(), candidates.get(i).shift())
                            .overlaps(interval(candidates.get(j).date(), candidates.get(j).shift()))) {
                        model.addLessOrEqual(LinearExpr.newBuilder()
                                .addTerm(candidates.get(i).var(), 1)
                                .addTerm(candidates.get(j).var(), 1), 1);
                    }
                }
            }
            for (LocalDate date : dates) {
                long oldCount = old.stream().filter(e -> e.workDate().equals(date)).count();
                if (oldCount > MAX_SHIFTS_PER_DAY) {
                    return invalid("More than two existing shifts on " + date + " for doctor " + doctor.doctorId());
                }
                LinearExprBuilder daily = LinearExpr.newBuilder();
                for (Candidate candidate : candidates) {
                    if (candidate.date().equals(date)) daily.addTerm(candidate.var(), 1);
                }
                model.addLessOrEqual(daily, MAX_SHIFTS_PER_DAY - oldCount);
            }
            int existingMinutes = old.stream()
                    .filter(e -> !e.workDate().isBefore(input.startDate()) && !e.workDate().isAfter(input.endDate()))
                    .mapToInt(ExistingAssignment::workingMinutes).sum();
            int remaining = Math.max(0, doctor.monthlyTargetMinutes() - existingMinutes);
            LinearExprBuilder monthly = LinearExpr.newBuilder();
            for (Candidate candidate : candidates) monthly.addTerm(candidate.var(), candidate.shift().durationMinutes());
            model.addLessOrEqual(monthly, remaining);
        }
        LinearExprBuilder objective = LinearExpr.newBuilder();
        for (Candidate candidate : all) objective.addTerm(candidate.var(), candidate.shift().durationMinutes());
        model.maximize(objective);
        CpSolver solver = new CpSolver();
        solver.getParameters().setMaxTimeInSeconds(MAX_SOLVE_SECONDS);
        solver.getParameters().setNumSearchWorkers(1);
        CpSolverStatus status = solver.solve(model);
        if (status != CpSolverStatus.OPTIMAL && status != CpSolverStatus.FEASIBLE) {
            return new ScheduleSolverResult(List.of(), List.of(), false, status.name(),
                    "Solver did not find a feasible solution");
        }
        List<WorkingAssignment> generated = new ArrayList<>();
        Map<UUID, Integer> generatedMinutes = new HashMap<>();
        for (Candidate candidate : all) {
            if (solver.booleanValue(candidate.var())) {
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
    private static ScheduleSolverResult invalid(String message) {
        return new ScheduleSolverResult(List.of(), List.of(), false, "INVALID_INPUT", message);
    }
}
