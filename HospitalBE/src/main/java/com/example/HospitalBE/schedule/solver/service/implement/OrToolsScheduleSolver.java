package com.example.HospitalBE.schedule.solver.service.implement;

import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.ScheduleSolver;
import com.google.ortools.Loader;
import com.google.ortools.sat.*;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.*;


@Component
public class OrToolsScheduleSolver implements ScheduleSolver {
    @Override
    public ScheduleSolverResult solve(ScheduleSolverInput input) {
        Loader.loadNativeLibraries();
        CpModel model = new CpModel();

        List<LocalDate> dates = input.startDate().datesUntil(input.endDate().plusDays(1)).toList();
        List<DoctorCandidate> doctors = input.doctors();
        List<ShiftDefinition> shifts = input.shifts();

        if (shifts.isEmpty()) {
            return new ScheduleSolverResult(List.of(), List.of(), false, "INVALID_INPUT", "Shift definition is empty");
        }

        if (doctors.isEmpty()) {
            return new ScheduleSolverResult(List.of(), List.of(), false, "INVALID_INPUT", "Doctor candidate is empty");
        }

        Map<String, BoolVar> work = new HashMap<>();

        for (DoctorCandidate doctor : doctors) {
            if (!doctor.active()) {
                continue;
            }
            for (LocalDate date : dates) {
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
                    continue;
                }
                for (ShiftDefinition shift : shifts) {
                    String key = key(doctor.doctorId(), date, shift.shiftId());
                    work.put(key, model.newBoolVar("work_" + key));
                }
            }
        }

        for (DoctorCandidate doctor : doctors) {
            if (!doctor.active()) {
                continue;
            }

            LinearExprBuilder total = LinearExpr.newBuilder();

            for (LocalDate date : dates) {
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
                    continue;
                }
                for (ShiftDefinition shift : shifts) {
                    String key = key(doctor.doctorId(), date, shift.shiftId());
                    total.addTerm(work.get(key), shift.durationMinutes());
                }
            }
            model.addLessOrEqual(total, doctor.monthlyTargetMinutes());
        }


        LinearExprBuilder objective = LinearExpr.newBuilder();

        for (DoctorCandidate doctor : doctors) {
            if (!doctor.active()) {
                continue;
            }
            for (LocalDate date : dates) {
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
                    continue;
                }
                for (ShiftDefinition shift : shifts) {
                    BoolVar variable = work.get(key(doctor.doctorId(), date, shift.shiftId()));
                    objective.addTerm(variable, shift.durationMinutes());
                }
            }
        }

        model.maximize(objective);

        CpSolver solver = new CpSolver();
        solver.getParameters().setMaxTimeInSeconds(30);
        solver.getParameters().setNumSearchWorkers(1);

        CpSolverStatus status = solver.solve(model);
        if (status != CpSolverStatus.OPTIMAL && status != CpSolverStatus.FEASIBLE) {
            return new ScheduleSolverResult(
                    List.of(), List.of(), false, status.name(),
                    "OR-TOOLS: could not find feasible solution"
            );
        }

        List<WorkingAssignment> assignments = new ArrayList<>();
        List<DoctorWorkload> workloads = new ArrayList<>();

        for (DoctorCandidate doctor : doctors) {
            if (!doctor.active()) {
                continue;
            }

            int assignedMinutes = 0;
            for (LocalDate date : dates) {
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
                    continue;
                }
                for (ShiftDefinition shift : shifts) {
                    BoolVar variable = work.get(key(doctor.doctorId(), date, shift.shiftId()));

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
            workloads.add(
                    new DoctorWorkload(
                            doctor.doctorId(),
                            doctor.monthlyTargetMinutes(),
                            assignedMinutes
                    )
            );
        }

        return new ScheduleSolverResult(
                assignments,
                workloads,
                true,
                status.name(),
                null
        );
    }

    private String key(UUID doctorId, LocalDate date, UUID shiftId) {
        return doctorId + "_" + date + "_" + shiftId;
    }
}
