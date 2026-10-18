
package com.example.HospitalBE.schedule.solver.service.implement;

import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.google.ortools.Loader;
import com.google.ortools.sat.BoolVar;
import com.google.ortools.sat.CpModel;
import com.google.ortools.sat.CpSolver;
import com.google.ortools.sat.CpSolverStatus;
import com.google.ortools.sat.LinearExpr;
import com.google.ortools.sat.LinearExprBuilder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class OrToolsScheduleSolver implements ScheduleSolver {

    private static final double MAX_SOLVE_TIME_SECONDS = 30.0;
    private static final int SEARCH_WORKERS = 1;

    @Override
    public ScheduleSolverResult solve(ScheduleSolverInput input) {
        if (input == null) {
            return invalidInput("Schedule solver input must not be null");
        }

        if (input.startDate() == null || input.endDate() == null) {
            return invalidInput("Schedule start date and end date are required");
        }

        if (input.startDate().isAfter(input.endDate())) {
            return invalidInput("Schedule start date must not be after end date");
        }

        List<DoctorCandidate> doctors = input.doctors();
        List<ShiftDefinition> shifts = input.shifts();

        if (doctors == null || doctors.isEmpty()) {
            return invalidInput("Doctor candidate is empty");
        }

        if (shifts == null || shifts.isEmpty()) {
            return invalidInput("Shift definition is empty");
        }

        for (ShiftDefinition shift : shifts) {
            if (shift == null
                    || shift.shiftId() == null
                    || shift.startTime() == null
                    || shift.endTime() == null
                    || shift.durationMinutes() <= 0) {
                return invalidInput("Shift definition contains invalid data");
            }
        }

        List<LocalDate> dates = input.startDate()
                .datesUntil(input.endDate().plusDays(1))
                .toList();

        List<ExistingAssignment> existingAssignments =
                input.existingAssignments() == null
                        ? List.of()
                        : input.existingAssignments();

        Loader.loadNativeLibraries();

        CpModel model = new CpModel();

        /*
         * Index shift definitions so existing assignments can be checked
         * against their original shift times.
         *
         * If existing assignments use inactive shifts, those shift
         * definitions must also be supplied to the solver.
         */
        Map<UUID, ShiftDefinition> shiftById = new HashMap<>();

        for (ShiftDefinition shift : shifts) {
            shiftById.put(shift.shiftId(), shift);
        }

        /*
         * Create a Boolean decision variable for every:
         * doctor + date + shift.
         *
         * work = 1 means the doctor is assigned to that shift.
         * work = 0 means the doctor is not assigned to that shift.
         *
         * Sunday is excluded because the current business rule
         * requires Sunday to be a rest day.
         */
        Map<String, BoolVar> work = new HashMap<>();

        for (DoctorCandidate doctor : doctors) {
            if (doctor == null || !doctor.active()) {
                continue;
            }

            if (doctor.doctorId() == null || doctor.departmentId() == null) {
                return invalidInput(
                        "Active doctor must have a doctor ID and department ID"
                );
            }

            for (LocalDate date : dates) {
                if (isSunday(date)) {
                    continue;
                }

                for (ShiftDefinition shift : shifts) {
                    String variableKey = key(
                            doctor.doctorId(),
                            date,
                            shift.shiftId()
                    );

                    work.put(
                            variableKey,
                            model.newBoolVar("work_" + variableKey)
                    );
                }
            }
        }

        /*
         * Constraint 1:
         * Do not schedule a doctor on a shift that overlaps
         * an existing non-cancelled assignment.
         *
         * Existing assignments are supplied by the generation service.
         */
        addExistingAssignmentConstraints(
                model,
                work,
                doctors,
                dates,
                shifts,
                existingAssignments,
                shiftById
        );

        /*
         * Constraint 2:
         * A doctor cannot be assigned to overlapping shifts
         * within the schedule being generated.
         *
         * This checks different dates too, which is important for
         * overnight shifts crossing midnight.
         */
        addGeneratedAssignmentOverlapConstraints(
                model,
                work,
                doctors,
                dates,
                shifts
        );

        /*
         * Constraint 3:
         * A doctor's existing workload plus newly generated workload
         * must not exceed the monthly target.
         *
         * Only existing assignments whose workDate is inside this
         * schedule period count toward the monthly target.
         */
        for (DoctorCandidate doctor : doctors) {
            if (doctor == null || !doctor.active()) {
                continue;
            }

            int existingMinutes = calculateExistingMinutes(
                    doctor.doctorId(),
                    input.startDate(),
                    input.endDate(),
                    existingAssignments
            );

            int remainingMinutes = Math.max(
                    0,
                    doctor.monthlyTargetMinutes() - existingMinutes
            );

            LinearExprBuilder generatedMinutes = LinearExpr.newBuilder();

            for (LocalDate date : dates) {
                if (isSunday(date)) {
                    continue;
                }

                for (ShiftDefinition shift : shifts) {
                    BoolVar variable = work.get(
                            key(doctor.doctorId(), date, shift.shiftId())
                    );

                    generatedMinutes.addTerm(
                            variable,
                            shift.durationMinutes()
                    );
                }
            }

            model.addLessOrEqual(generatedMinutes, remainingMinutes);
        }

        /*
         * Objective:
         * Maximize the total number of newly scheduled working minutes.
         *
         * This maximizes overall utilization but does not guarantee
         * equal workload distribution between doctors.
         */
        LinearExprBuilder objective = LinearExpr.newBuilder();

        for (DoctorCandidate doctor : doctors) {
            if (doctor == null || !doctor.active()) {
                continue;
            }

            for (LocalDate date : dates) {
                if (isSunday(date)) {
                    continue;
                }

                for (ShiftDefinition shift : shifts) {
                    BoolVar variable = work.get(
                            key(doctor.doctorId(), date, shift.shiftId())
                    );

                    objective.addTerm(
                            variable,
                            shift.durationMinutes()
                    );
                }
            }
        }

        model.maximize(objective);

        /*
         * Run CP-SAT.
         */
        CpSolver solver = new CpSolver();

        solver.getParameters()
                .setMaxTimeInSeconds(MAX_SOLVE_TIME_SECONDS);

        solver.getParameters()
                .setNumSearchWorkers(SEARCH_WORKERS);

        CpSolverStatus status = solver.solve(model);

        if (status != CpSolverStatus.OPTIMAL
                && status != CpSolverStatus.FEASIBLE) {
            return new ScheduleSolverResult(
                    List.of(),
                    List.of(),
                    false,
                    status.name(),
                    "OR-Tools could not find a feasible schedule"
            );
        }

        /*
         * Convert the solver solution into application DTOs.
         *
         * assignedMinutes represents newly generated assignments only.
         * Existing assignment minutes are used in the monthly cap above.
         */
        List<WorkingAssignment> assignments = new ArrayList<>();
        List<DoctorWorkload> workloads = new ArrayList<>();

        for (DoctorCandidate doctor : doctors) {
            if (doctor == null || !doctor.active()) {
                continue;
            }

            int assignedMinutes = 0;

            for (LocalDate date : dates) {
                if (isSunday(date)) {
                    continue;
                }

                for (ShiftDefinition shift : shifts) {
                    BoolVar variable = work.get(
                            key(doctor.doctorId(), date, shift.shiftId())
                    );

                    if (solver.booleanValue(variable)) {
                        assignedMinutes += shift.durationMinutes();

                        assignments.add(new WorkingAssignment(
                                doctor.doctorId(),
                                doctor.departmentId(),
                                shift.shiftId(),
                                date
                        ));
                    }
                }
            }

            workloads.add(new DoctorWorkload(
                    doctor.doctorId(),
                    doctor.monthlyTargetMinutes(),
                    assignedMinutes
            ));
        }

        return new ScheduleSolverResult(
                assignments,
                workloads,
                true,
                status.name(),
                null
        );
    }

    /**
     * Prevent a candidate assignment from overlapping an existing
     * assignment belonging to the same doctor.
     */
    private void addExistingAssignmentConstraints(
            CpModel model,
            Map<String, BoolVar> work,
            List<DoctorCandidate> doctors,
            List<LocalDate> dates,
            List<ShiftDefinition> shifts,
            List<ExistingAssignment> existingAssignments,
            Map<UUID, ShiftDefinition> shiftById
    ) {
        if (existingAssignments.isEmpty()) {
            return;
        }

        for (DoctorCandidate doctor : doctors) {
            if (doctor == null || !doctor.active()) {
                continue;
            }

            for (ExistingAssignment existing : existingAssignments) {
                if (existing == null
                        || existing.doctorId() == null
                        || existing.workDate() == null
                        || existing.shiftId() == null) {
                    continue;
                }

                if (!doctor.doctorId().equals(existing.doctorId())) {
                    continue;
                }

                ShiftDefinition existingShift =
                        shiftById.get(existing.shiftId());

                /*
                 * Without the original shift times, an existing
                 * assignment cannot be checked accurately.
                 */
                if (existingShift == null) {
                    continue;
                }

                for (LocalDate date : dates) {
                    if (isSunday(date)) {
                        continue;
                    }

                    for (ShiftDefinition candidateShift : shifts) {
                        if (!overlaps(
                                date,
                                candidateShift,
                                existing.workDate(),
                                existingShift
                        )) {
                            continue;
                        }

                        BoolVar candidate = work.get(
                                key(
                                        doctor.doctorId(),
                                        date,
                                        candidateShift.shiftId()
                                )
                        );

                        if (candidate != null) {
                            model.addEquality(candidate, 0);
                        }
                    }
                }
            }
        }
    }

    /**
     * Prevent the same doctor from receiving two overlapping
     * generated assignments.
     *
     * Pairwise constraints also handle shifts on consecutive dates
     * when one shift continues past midnight.
     */
    private void addGeneratedAssignmentOverlapConstraints(
            CpModel model,
            Map<String, BoolVar> work,
            List<DoctorCandidate> doctors,
            List<LocalDate> dates,
            List<ShiftDefinition> shifts
    ) {
        for (DoctorCandidate doctor : doctors) {
            if (doctor == null || !doctor.active()) {
                continue;
            }

            List<AssignmentCandidate> candidates = new ArrayList<>();

            for (LocalDate date : dates) {
                if (isSunday(date)) {
                    continue;
                }

                for (ShiftDefinition shift : shifts) {
                    BoolVar variable = work.get(
                            key(doctor.doctorId(), date, shift.shiftId())
                    );

                    if (variable != null) {
                        candidates.add(
                                new AssignmentCandidate(date, shift, variable)
                        );
                    }
                }
            }

            for (int i = 0; i < candidates.size(); i++) {
                AssignmentCandidate first = candidates.get(i);

                for (int j = i + 1; j < candidates.size(); j++) {
                    AssignmentCandidate second = candidates.get(j);

                    if (overlaps(
                            first.date(),
                            first.shift(),
                            second.date(),
                            second.shift()
                    )) {
                        model.addLessOrEqual(
                                LinearExpr.newBuilder()
                                        .addTerm(first.variable(), 1)
                                        .addTerm(second.variable(), 1),
                                1
                        );
                    }
                }
            }
        }
    }

    /**
     * Calculate existing workload inside the requested schedule period.
     */
    private int calculateExistingMinutes(
            UUID doctorId,
            LocalDate startDate,
            LocalDate endDate,
            List<ExistingAssignment> existingAssignments
    ) {
        int totalMinutes = 0;

        for (ExistingAssignment existing : existingAssignments) {
            if (existing == null
                    || existing.doctorId() == null
                    || existing.workDate() == null) {
                continue;
            }

            if (!doctorId.equals(existing.doctorId())) {
                continue;
            }

            if (existing.workDate().isBefore(startDate)
                    || existing.workDate().isAfter(endDate)) {
                continue;
            }

            totalMinutes += Math.max(0, existing.workingMinutes());
        }

        return totalMinutes;
    }

    /**
     * A shift interval is [start, end).
     * Therefore, one shift ending at 12:00 and another starting at
     * 12:00 do not overlap.
     */
    private boolean overlaps(
            LocalDate dateA,
            ShiftDefinition shiftA,
            LocalDate dateB,
            ShiftDefinition shiftB
    ) {
        LocalDateTime startA = getShiftStart(dateA, shiftA);
        LocalDateTime endA = getShiftEnd(dateA, shiftA);

        LocalDateTime startB = getShiftStart(dateB, shiftB);
        LocalDateTime endB = getShiftEnd(dateB, shiftB);

        return startA.isBefore(endB) && startB.isBefore(endA);
    }

    private LocalDateTime getShiftStart(
            LocalDate date,
            ShiftDefinition shift
    ) {
        return date.atTime(shift.startTime());
    }

    private LocalDateTime getShiftEnd(
            LocalDate date,
            ShiftDefinition shift
    ) {
        boolean crossesMidnight =
                shift.overnight()
                        || !shift.endTime().isAfter(shift.startTime());

        LocalDate endDate = crossesMidnight
                ? date.plusDays(1)
                : date;

        return endDate.atTime(shift.endTime());
    }

    private boolean isSunday(LocalDate date) {
        return date.getDayOfWeek() == DayOfWeek.SUNDAY;
    }

    private String key(
            UUID doctorId,
            LocalDate date,
            UUID shiftId
    ) {
        return doctorId + "_" + date + "_" + shiftId;
    }

    private ScheduleSolverResult invalidInput(String message) {
        return new ScheduleSolverResult(
                List.of(),
                List.of(),
                false,
                "INVALID_INPUT",
                message
        );
    }

    private record AssignmentCandidate(
            LocalDate date,
            ShiftDefinition shift,
            BoolVar variable
    ) {
    }
}

//package com.example.HospitalBE.schedule.solver.service.implement;
//
//import com.example.HospitalBE.schedule.solver.dto.*;
//        import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
//import com.google.ortools.Loader;
//import com.google.ortools.sat.*;
//        import org.springframework.stereotype.Component;
//
//import java.time.DayOfWeek;
//import java.time.LocalDate;
//import java.util.*;
//
//
//@Component
//public class OrToolsScheduleSolver implements ScheduleSolver {
//    @Override
//    public ScheduleSolverResult solve(ScheduleSolverInput input) {
//        Loader.loadNativeLibraries();
//        CpModel model = new CpModel();
//
//        List<LocalDate> dates = input.startDate().datesUntil(input.endDate().plusDays(1)).toList();
//        List<DoctorCandidate> doctors = input.doctors();
//        List<ShiftDefinition> shifts = input.shifts();
//
//        if (shifts.isEmpty()) {
//            return new ScheduleSolverResult(List.of(), List.of(), false, "INVALID_INPUT", "Shift definition is empty");
//        }
//
//        if (doctors.isEmpty()) {
//            return new ScheduleSolverResult(List.of(), List.of(), false, "INVALID_INPUT", "Doctor candidate is empty");
//        }
//
//        Map<String, BoolVar> work = new HashMap<>();
//
//        for (DoctorCandidate doctor : doctors) {
//            if (!doctor.active()) {
//                continue;
//            }
//            for (LocalDate date : dates) {
//                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
//                    continue;
//                }
//                for (ShiftDefinition shift : shifts) {
//                    String key = key(doctor.doctorId(), date, shift.shiftId());
//                    work.put(key, model.newBoolVar("work_" + key));
//                }
//            }
//        }
//
//        for (DoctorCandidate doctor : doctors) {
//            if (!doctor.active()) {
//                continue;
//            }
//
//            LinearExprBuilder total = LinearExpr.newBuilder();
//
//            for (LocalDate date : dates) {
//                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
//                    continue;
//                }
//                for (ShiftDefinition shift : shifts) {
//                    String key = key(doctor.doctorId(), date, shift.shiftId());
//                    total.addTerm(work.get(key), shift.durationMinutes());
//                }
//            }
//            model.addLessOrEqual(total, doctor.monthlyTargetMinutes());
//        }
//
//
//        LinearExprBuilder objective = LinearExpr.newBuilder();
//
//        for (DoctorCandidate doctor : doctors) {
//            if (!doctor.active()) {
//                continue;
//            }
//            for (LocalDate date : dates) {
//                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
//                    continue;
//                }
//                for (ShiftDefinition shift : shifts) {
//                    BoolVar variable = work.get(key(doctor.doctorId(), date, shift.shiftId()));
//                    objective.addTerm(variable, shift.durationMinutes());
//                }
//            }
//        }
//
//        model.maximize(objective);
//
//        CpSolver solver = new CpSolver();
//        solver.getParameters().setMaxTimeInSeconds(30);
//        solver.getParameters().setNumSearchWorkers(1);
//
//        CpSolverStatus status = solver.solve(model);
//        if (status != CpSolverStatus.OPTIMAL && status != CpSolverStatus.FEASIBLE) {
//            return new ScheduleSolverResult(
//                    List.of(), List.of(), false, status.name(),
//                    "OR-TOOLS: could not find feasible solution"
//            );
//        }
//
//        List<WorkingAssignment> assignments = new ArrayList<>();
//        List<DoctorWorkload> workloads = new ArrayList<>();
//
//        for (DoctorCandidate doctor : doctors) {
//            if (!doctor.active()) {
//                continue;
//            }
//
//            int assignedMinutes = 0;
//            for (LocalDate date : dates) {
//                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
//                    continue;
//                }
//                for (ShiftDefinition shift : shifts) {
//                    BoolVar variable = work.get(key(doctor.doctorId(), date, shift.shiftId()));
//
//                    if (solver.booleanValue(variable)) {
//                        assignedMinutes += shift.durationMinutes();
//
//                        assignments.add(new WorkingAssignment(
//                                doctor.doctorId(),
//                                doctor.departmentId(),
//                                shift.shiftId(),
//                                date
//                        ));
//                    }
//                }
//            }
//            workloads.add(
//                    new DoctorWorkload(
//                            doctor.doctorId(),
//                            doctor.monthlyTargetMinutes(),
//                            assignedMinutes
//                    )
//            );
//        }
//
//        return new ScheduleSolverResult(
//                assignments,
//                workloads,
//                true,
//                status.name(),
//                null
//        );
//    }
//
//    private String key(UUID doctorId, LocalDate date, UUID shiftId) {
//        return doctorId + "_" + date + "_" + shiftId;
//    }
//
//
//}
