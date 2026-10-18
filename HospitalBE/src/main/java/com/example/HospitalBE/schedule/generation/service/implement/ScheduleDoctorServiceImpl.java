package com.example.HospitalBE.schedule.generation.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.doctor.entity.Doctor;
import com.example.HospitalBE.doctor.repository.DoctorRepository;
import com.example.HospitalBE.room.entity.Room;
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
    public ScheduleAssignmentResponse createScheduleDoctor(CreateDoctorScheduleRequest request) {

        Doctor doctor = doctorRepository.findById(request.doctorId()).orElseThrow(
                () -> new AppException(ErrorCode.DOCTOR_NOT_FOUND)
        );
        Shift shift = shiftRepository.findById(request.shiftId()).orElseThrow(
                () -> new AppException(ErrorCode.SHIFT_NOT_FOUND)
        );
        Room room = null;
        if(request.roomId() != null){
            room = roomRepository.findById(request.roomId()).orElseThrow(
                    () -> new AppException(ErrorCode.ROOM_NOT_FOUND)
            );
        }
        if(DayOfWeek.SUNDAY.equals(request.workDate().getDayOfWeek())){
            throw new AppException(ErrorCode.SCHEDULE_CANNOT_CREATE_ON_SUNDAY);
        }

        if(scheduleRepository.existsByDoctor_UserIdAndWorkDateAndShift_ShiftId(request.doctorId(), request.workDate(), request.shiftId())){
            throw new AppException(ErrorCode.DOCTOR_ALREADY_HAVE_SCHEDULE);
        }
        if(scheduleRepository.existsByWorkDateAndRoom_RoomIdAndShift_ShiftId(request.workDate(), request.roomId(), request.shiftId())){
            throw new AppException(ErrorCode.ROOM_ALREADY_HAVE_ASSIGNED_SCHEDULE_THIS_TIME);
        }
        if (room != null && !room.getDepartment().getDepartmentId().equals(doctor.getDepartment().getDepartmentId())){
            throw new AppException(ErrorCode.DOCTOR_DONT_HAVE_AUTHORIZED_FOR_THIS_ROOM);
        }

        ScheduleAssignment scheduleAssignment = ScheduleAssignment
                .builder()
                .doctor(doctor)
                .shift(shift)
                .room(room)
                .department(doctor.getDepartment())
                .workDate(request.workDate())
                .workingMinutes(shift.getDurationMinutes())
                .overtime(false)
                .assignmentType(room == null ? AssignmentType.HOSPITAL_DUTY : AssignmentType.ROOM_ASSIGNED)
                .status(AssignmentStatus.MANUAL)
                .build();
        ScheduleAssignment savedSchedule = scheduleRepository.save(scheduleAssignment);

        return scheduleAssignmentMapper.toScheduleAssignmentResponse(savedSchedule);
    }

    @Override
    @Transactional
    public Void cancelScheduleDoctor(UUID scheduleId) {
        ScheduleAssignment schedule = scheduleRepository.findById(scheduleId).orElseThrow(
                () -> new AppException(ErrorCode.SCHEDULE_DOCTOR_NOT_FOUND)
        );

        schedule.setStatus(AssignmentStatus.CANCELLED);
        scheduleRepository.save(schedule);
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduleAssignmentResponse> getAllScheduleDoctor(LocalDate workDate) {
        List<ScheduleAssignment> schedules = scheduleRepository.findAllByWorkDate(workDate);
        return scheduleAssignmentMapper.toScheduleAssignmentResponseList(schedules);
    }
}
