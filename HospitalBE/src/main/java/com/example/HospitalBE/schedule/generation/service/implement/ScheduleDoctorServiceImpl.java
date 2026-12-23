package com.example.HospitalBE.schedule.generation.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.room.entity.Room;
import com.example.HospitalBE.room.enums.RoomStatus;
import com.example.HospitalBE.room.repository.RoomRepository;
import com.example.HospitalBE.schedule.generation.dto.request.CreateDoctorScheduleRequest;
import com.example.HospitalBE.schedule.generation.dto.response.ScheduleAssignmentResponse;
import com.example.HospitalBE.schedule.generation.entity.ScheduleAssignment;
import com.example.HospitalBE.schedule.generation.enums.AssignmentStatus;
import com.example.HospitalBE.schedule.generation.enums.AssignmentType;
import com.example.HospitalBE.schedule.generation.mapper.ScheduleAssignmentMapper;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.schedule.generation.service.ScheduleDoctorService;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.repository.ShiftRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class ScheduleDoctorServiceImpl implements ScheduleDoctorService {
    private final ScheduleAssigmentRepository scheduleRepository;
    private final ShiftRepository shiftRepository;
    private final RoomRepository roomRepository;
    private final DoctorRepository doctorRepository;
    private final ScheduleAssignmentMapper scheduleAssignmentMapper;

    public ScheduleDoctorServiceImpl(ScheduleAssigmentRepository scheduleRepository, ShiftRepository shiftRepository, RoomRepository roomRepository, DoctorRepository doctorRepository, ScheduleAssignmentMapper scheduleAssignmentMapper) {
        this.scheduleRepository = scheduleRepository;
        this.shiftRepository = shiftRepository;
        this.roomRepository = roomRepository;
        this.doctorRepository = doctorRepository;
        this.scheduleAssignmentMapper = scheduleAssignmentMapper;
    }

    @Override
    @Transactional
    public ScheduleAssignmentResponse createScheduleDoctor(CreateDoctorScheduleRequest request, UUID scopeDepartmentId) {

        Doctor doctor = doctorRepository.findById(request.doctorId()).orElseThrow(
                () -> new AppException(ErrorCode.DOCTOR_NOT_FOUND)
        );
        if(doctor.getDepartment() == null){
            throw new AppException(ErrorCode.DOCTOR_NOT_HAVE_DEPARTMENT);
        }
        if (scopeDepartmentId != null
                && !scopeDepartmentId.equals(doctor.getDepartment().getDepartmentId())) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
        Shift shift = shiftRepository.findById(request.shiftId()).orElseThrow(
                () -> new AppException(ErrorCode.SHIFT_NOT_FOUND)
        );
        if(!shift.getActive()){
            throw new AppException(ErrorCode.SHIFT_IS_NOT_ACTIVE);
        }
        Room room = null;
        if(request.roomId() != null){
            room = roomRepository.findById(request.roomId()).orElseThrow(
                    () -> new AppException(ErrorCode.ROOM_NOT_FOUND)
            );

            if(room.getStatus() != RoomStatus.ACTIVE){
                throw new AppException(ErrorCode.ROOM_IS_NOT_ACTIVE);
            }

            if (room.getDepartment() == null
                    || !room.getDepartment().getDepartmentId().equals(
                    doctor.getDepartment().getDepartmentId())) {
                throw new AppException(
                        ErrorCode.DOCTOR_DONT_HAVE_AUTHORIZED_FOR_THIS_ROOM);
            }

            // if (room.getCapacity() <= 0) {
            //     throw new AppException(ErrorCode.ROOM_NOT_HAVE_OPACITY);
            // }
        }
        LocalDate date = request.workDate();

        LocalDateTime newStart = getShiftStart(date, shift);
        LocalDateTime newEnd = getShiftEnd(date, shift);

        if(overlapsSunday(newStart, newEnd)){
            throw new AppException(ErrorCode.SCHEDULE_CANNOT_CREATE_ON_SUNDAY);
        }
        // Include adjacent dates for overnight shifts.
        List<ScheduleAssignment> nearbyAssignments =
                scheduleRepository.findByWorkDateBetween(
                                date.minusDays(1),
                                date.plusDays(1)
                        ).stream()
                        .filter(a -> a.getStatus() != AssignmentStatus.CANCELLED)
                        .toList();

        List<ScheduleAssignment> doctorAssignments =
                nearbyAssignments.stream()
                        .filter(a -> a.getDoctor().getUserId()
                                .equals(doctor.getUserId()))
                        .toList();

        // Maximum two shifts starting on the same day.
        long dailyShiftCount = doctorAssignments.stream()
                .filter(a -> a.getWorkDate().equals(date))
                .count();

        if (dailyShiftCount >= 2) {
            throw new AppException(
                    "Doctor cannot have more than 2 shifts per day");
        }

        // Doctor cannot work overlapping shifts.
        for (ScheduleAssignment existing : doctorAssignments) {
            if (overlaps(
                    newStart,
                    newEnd,
                    getShiftStart(existing.getWorkDate(), existing.getShift()),
                    getShiftEnd(existing.getWorkDate(), existing.getShift())
            )) {
                throw new AppException(
                        ErrorCode.DOCTOR_ALREADY_HAVE_SCHEDULE);
            }
        }

        // Monthly workload includes MANUAL and GENERATED assignments.
        YearMonth month = YearMonth.from(date);

        int existingMonthlyMinutes =
                scheduleRepository.findByWorkDateBetween(
                                month.atDay(1),
                                month.atEndOfMonth()
                        ).stream()
                        .filter(a -> a.getStatus() != AssignmentStatus.CANCELLED)
                        .filter(a -> a.getDoctor().getUserId()
                                .equals(doctor.getUserId()))
                        .mapToInt(ScheduleAssignment::getWorkingMinutes)
                        .sum();

        int targetMinutes = Math.multiplyExact(
                doctor.getMonthlyTargetHours(), 60);

//        if (existingMonthlyMinutes + shift.getDurationMinutes()
//                > targetMinutes) {
//            throw new AppException(
//                    "Assignment exceeds doctor's monthly target hours");
//        }

        // Room capacity must account for overlapping intervals,
        // not just identical shift IDs.
        if (room != null) {
            UUID roomId = room.getRoomId();

            List<ScheduleAssignment> roomAssignments =
                    nearbyAssignments.stream()
                            .filter(a -> a.getRoom() != null)
                            .filter(a -> roomId.equals(a.getRoom().getRoomId()))
                            .toList();

            if (!hasRoomCapacity(
                    roomAssignments,
                    newStart,
                    newEnd,
                    room.getCapacity()
            )) {
                throw new AppException(
                        ErrorCode.ROOM_ALREADY_HAVE_ASSIGNED_SCHEDULE_THIS_TIME);
            }
        }

        ScheduleAssignment scheduleAssignment = ScheduleAssignment.builder()
                .doctor(doctor)
                .generation(null)
                .department(doctor.getDepartment())
                .shift(shift)
                .room(room)
                .workDate(date)
                .workingMinutes(shift.getDurationMinutes())
                .overtime(false)
                .assignmentType(room == null ? AssignmentType.HOSPITAL_DUTY : AssignmentType.ROOM_ASSIGNED)
                .status(AssignmentStatus.PUBLISHED)
                .build();

        ScheduleAssignment saved =
                scheduleRepository.saveAndFlush(scheduleAssignment);

        return scheduleAssignmentMapper
                .toScheduleAssignmentResponse(saved);
    }

    private LocalDateTime getShiftStart(LocalDate date, Shift shift) {
        return date.atTime(shift.getStartTime());
    }

    private LocalDateTime getShiftEnd(LocalDate date, Shift shift) {
        LocalDateTime start = getShiftStart(date, shift);
        LocalDateTime end = date.atTime(shift.getEndTime());

        if (!end.isAfter(start)) {
            end = end.plusDays(1);
        }

        return end;
    }

    private boolean overlaps(
            LocalDateTime startA,
            LocalDateTime endA,
            LocalDateTime startB,
            LocalDateTime endB
    ) {
        return startA.isBefore(endB) && startB.isBefore(endA);
    }

    private boolean overlapsSunday(
            LocalDateTime start,
            LocalDateTime end
    ) {
        LocalDate day = start.toLocalDate();

        while (day.atStartOfDay().isBefore(end)) {
            if (day.getDayOfWeek() == DayOfWeek.SUNDAY) {
                LocalDateTime sundayStart = day.atStartOfDay();
                LocalDateTime mondayStart = sundayStart.plusDays(1);

                if (overlaps(start, end, sundayStart, mondayStart)) {
                    return true;
                }
            }

            day = day.plusDays(1);
        }

        return false;
    }

    private boolean hasRoomCapacity(
            List<ScheduleAssignment> assignments,
            LocalDateTime newStart,
            LocalDateTime newEnd,
            int capacity
    ) {
        record Event(LocalDateTime time, int delta) {}

        List<Event> events = new ArrayList<>();

        for (ScheduleAssignment assignment : assignments) {
            LocalDateTime existingStart = getShiftStart(
                    assignment.getWorkDate(),
                    assignment.getShift()
            );

            LocalDateTime existingEnd = getShiftEnd(
                    assignment.getWorkDate(),
                    assignment.getShift()
            );

            LocalDateTime overlapStart =
                    existingStart.isAfter(newStart)
                            ? existingStart : newStart;

            LocalDateTime overlapEnd =
                    existingEnd.isBefore(newEnd)
                            ? existingEnd : newEnd;

            if (overlapStart.isBefore(overlapEnd)) {
                events.add(new Event(overlapStart, 1));
                events.add(new Event(overlapEnd, -1));
            }
        }

        events.sort(
                Comparator.comparing(Event::time)
                        .thenComparingInt(Event::delta)
        );

        int occupied = 0;

        for (Event event : events) {
            occupied += event.delta();

            if (occupied >= capacity) {
                return false;
            }
        }

        return true;
    }

    @Override
    @Transactional
    public Void cancelScheduleDoctor(UUID scheduleId, UUID scopeDepartmentId) {
        ScheduleAssignment schedule = scheduleRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_DOCTOR_NOT_FOUND)
        );
        if (scopeDepartmentId != null
                && (schedule.getDepartment() == null
                || !scopeDepartmentId.equals(schedule.getDepartment().getDepartmentId()))) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }

        schedule.setStatus(AssignmentStatus.CANCELLED);
        scheduleRepository.save(schedule);
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduleAssignmentResponse> getAllScheduleDoctor(LocalDate workDate, UUID scopeDepartmentId) {
        List<ScheduleAssignment> schedules = scopeDepartmentId != null
                ? scheduleRepository.findAllByWorkDateAndDepartmentId(workDate, scopeDepartmentId)
                : scheduleRepository.findAllByWorkDate(workDate);
        return scheduleAssignmentMapper.toScheduleAssignmentResponseList(schedules);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduleAssignmentResponse> getRoomSchedules(UUID roomId, LocalDate startDate, LocalDate endDate) {
        if (roomId == null) {
            throw new AppException("Room id is required");
        }
        if (startDate == null || endDate == null) {
            throw new AppException("Start date and end date are required");
        }
        if (startDate.isAfter(endDate)) {
            throw new AppException("Start date must be before or equal to end date");
        }
        if (!roomRepository.existsById(roomId)) {
            throw new AppException(ErrorCode.ROOM_NOT_FOUND);
        }

        List<ScheduleAssignment> schedules =
                scheduleRepository.findActiveByRoomAndWorkDateBetween(roomId, startDate, endDate);

        return scheduleAssignmentMapper.toScheduleAssignmentResponseList(schedules);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduleAssignmentResponse> getDepartmentSchedules(UUID departmentId, LocalDate startDate, LocalDate endDate) {
        if (departmentId == null) {
            throw new AppException(ErrorCode.DEPARTMENT_NOT_FOUND);
        }
        if (startDate == null || endDate == null) {
            throw new AppException("Start date and end date are required");
        }
        if (startDate.isAfter(endDate)) {
            throw new AppException("Start date must be before or equal to end date");
        }

        List<ScheduleAssignment> schedules =
                scheduleRepository.findActiveByDepartmentAndWorkDateBetween(departmentId, startDate, endDate);

        return scheduleAssignmentMapper.toScheduleAssignmentResponseList(schedules);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduleAssignmentResponse> getHospitalDutySchedules(
            LocalDate startDate,
            LocalDate endDate,
            UUID departmentId
    ) {
        if (startDate == null || endDate == null) {
            throw new AppException("Start date and end date are required");
        }
        if (startDate.isAfter(endDate)) {
            throw new AppException("Start date must be before or equal to end date");
        }

        List<ScheduleAssignment> schedules =
                scheduleRepository.findActiveHospitalDutyBetween(departmentId, startDate, endDate);

        return scheduleAssignmentMapper.toScheduleAssignmentResponseList(schedules);
    }
}
