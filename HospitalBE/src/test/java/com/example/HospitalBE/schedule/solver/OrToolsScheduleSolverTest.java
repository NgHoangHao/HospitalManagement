package com.example.HospitalBE.schedule.solver;

import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.schedule.solver.dto.*;
import com.example.HospitalBE.schedule.solver.service.implement.OrToolsScheduleSolver;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("OrToolsScheduleSolver — Approach 1 (Weekly Balance & Room Coverage)")
class OrToolsScheduleSolverTest {

    private final OrToolsScheduleSolver solver = new OrToolsScheduleSolver();

    private static final ShiftDefinition MORNING = new ShiftDefinition(
            UUID.fromString("00000000-0000-0000-0000-000000000001"),
            "MORNING",
            LocalTime.of(7, 30),
            LocalTime.of(11, 30),
            240,
            false
    );

    private static final ShiftDefinition AFTERNOON = new ShiftDefinition(
            UUID.fromString("00000000-0000-0000-0000-000000000002"),
            "AFTERNOON",
            LocalTime.of(13, 0),
            LocalTime.of(17, 0),
            240,
            false
    );

    @Test
    @DisplayName("Every active doctor gets shifts across every week instead of front-loading early in the month")
    void distributesShiftsAcrossEveryWeekOfMonth() {
        UUID deptId = UUID.randomUUID();
        UUID fullTimeDocId = UUID.randomUUID();
        UUID partTimeDocId = UUID.randomUUID();

        // Dec 2026 spans 5 Monday-anchored week buckets (Dec 1-5, 7-12, 14-19, 21-26, 28-31)
        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = LocalDate.of(2026, 12, 31);

        List<DoctorCandidate> doctors = List.of(
                new DoctorCandidate(fullTimeDocId, deptId, 160 * 60, true), // 40 shifts
                new DoctorCandidate(partTimeDocId, deptId, 20 * 60, true)   // 5 shifts (1 per week!)
        );
        List<RoomInput> rooms = List.of(
                new RoomInput(UUID.randomUUID(), deptId, "R-101", 1, RoomStatus.ACTIVE),
                new RoomInput(UUID.randomUUID(), deptId, "R-102", 1, RoomStatus.ACTIVE)
        );

        ScheduleSolverResult result = solver.solve(new ScheduleSolverInput(
                start, end, doctors, List.of(MORNING, AFTERNOON), rooms, List.of()
        ));

        assertTrue(result.feasible(), "Schedule must be feasible");
        assertEquals("OPTIMAL", result.solverStatus(), "Solver should prove OPTIMAL quickly without hitting timeout");
        assertEquals(2, result.workloads().size());
        assertTrue(result.workloads().stream().allMatch(w -> w.shortageMinutes() == 0),
                "Both doctors must reach 100% of their monthly target");

        // Verify part-time doctor (5 shifts total) works in all 5 calendar weeks (no front-loading!)
        Set<LocalDate> partTimeWeeks = result.assignments().stream()
                .filter(a -> partTimeDocId.equals(a.doctorId()))
                .map(a -> a.workDate().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)))
                .collect(Collectors.toSet());
        assertEquals(5, partTimeWeeks.size(),
                "Part-time doctor with 5 shifts across 5 weeks should have 1 shift in every week");

        // Verify full-time doctor (40 shifts) also works in all 5 weeks with balanced weekly hours
        Map<LocalDate, Long> fullTimeShiftsByWeek = result.assignments().stream()
                .filter(a -> fullTimeDocId.equals(a.doctorId()))
                .collect(Collectors.groupingBy(
                        a -> a.workDate().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)),
                        Collectors.counting()
                ));
        assertEquals(5, fullTimeShiftsByWeek.size(),
                "Full-time doctor must be scheduled in all 5 weeks of December");
        // No full week (6 days = max 12 shifts) should be overloaded to 12 while another full week is starved
        fullTimeShiftsByWeek.values().forEach(weekShifts ->
                assertTrue(weekShifts >= 4 && weekShifts <= 10,
                        "Expected smooth weekly shift count between 4 and 10, got " + weekShifts));
    }

    @Test
    @DisplayName("Two doctors sharing 1 active room spread across distinct shifts to maximize room coverage without collisions")
    void avoidsRoomCollisionsWhenSingleRoomHasEnoughMonthlyCapacity() {
        UUID deptId = UUID.randomUUID();
        UUID docA = UUID.randomUUID();
        UUID docB = UUID.randomUUID();

        // Dec 2026 has 27 non-Sunday days * 2 shifts = 54 room-shifts for 1 room.
        // Doc A (20 shifts) + Doc B (20 shifts) = 40 shifts <= 54 room-shifts.
        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = LocalDate.of(2026, 12, 31);

        List<DoctorCandidate> doctors = List.of(
                new DoctorCandidate(docA, deptId, 80 * 60, true),
                new DoctorCandidate(docB, deptId, 80 * 60, true)
        );
        List<RoomInput> singleRoom = List.of(
                new RoomInput(UUID.randomUUID(), deptId, "R-101", 1, RoomStatus.ACTIVE)
        );

        ScheduleSolverResult result = solver.solve(new ScheduleSolverInput(
                start, end, doctors, List.of(MORNING, AFTERNOON), singleRoom, List.of()
        ));

        assertTrue(result.feasible());
        assertEquals("OPTIMAL", result.solverStatus(), "Solver should prove OPTIMAL quickly without hitting timeout");
        assertEquals(40, result.assignments().size());

        // Every generated (workDate, shiftId) pair should be unique so 100% of shifts fit in R-101!
        Set<String> uniqueDateShifts = result.assignments().stream()
                .map(a -> a.workDate() + "|" + a.shiftId())
                .collect(Collectors.toSet());
        assertEquals(40, uniqueDateShifts.size(),
                "Doctors should spread across 40 distinct (date, shift) slots with 0 room collisions");
    }

    @Test
    @DisplayName("Never schedules on Sunday or Saturday overnight shifts touching Sunday, and respects existing assignments")
    void enforcesSundayRestAndExistingAssignments() {
        UUID deptId = UUID.randomUUID();
        UUID docId = UUID.randomUUID();

        ShiftDefinition saturdayOvernightCandidate = new ShiftDefinition(
                UUID.fromString("00000000-0000-0000-0000-000000000003"),
                "OVERNIGHT",
                LocalTime.of(22, 0),
                LocalTime.of(6, 0),
                480,
                true
        );

        LocalDate start = LocalDate.of(2026, 12, 1);
        LocalDate end = LocalDate.of(2026, 12, 14);

        ExistingAssignment manualShift = new ExistingAssignment(
                docId,
                LocalDate.of(2026, 12, 2),
                MORNING.shiftId(),
                240,
                MORNING.startTime(),
                MORNING.endTime(),
                false
        );

        ScheduleSolverResult result = solver.solve(new ScheduleSolverInput(
                start,
                end,
                List.of(new DoctorCandidate(docId, deptId, 40 * 60, true)),
                List.of(MORNING, AFTERNOON, saturdayOvernightCandidate),
                List.of(),
                List.of(manualShift)
        ));

        assertTrue(result.feasible());
        for (WorkingAssignment a : result.assignments()) {
            assertNotEquals(DayOfWeek.SUNDAY, a.workDate().getDayOfWeek(), "Must never schedule on Sunday");
            if (a.workDate().getDayOfWeek() == DayOfWeek.SATURDAY) {
                assertNotEquals(saturdayOvernightCandidate.shiftId(), a.shiftId(),
                        "Saturday overnight shift touching Sunday must be excluded");
            }
            assertFalse(a.workDate().equals(LocalDate.of(2026, 12, 2)) && a.shiftId().equals(MORNING.shiftId()),
                    "Must not duplicate or overlap existing manual assignment");
        }
    }
}
