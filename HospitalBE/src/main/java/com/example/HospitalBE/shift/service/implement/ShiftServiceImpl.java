package com.example.HospitalBE.shift.service.implement;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.shift.dto.request.CreateShiftRequest;
import com.example.HospitalBE.shift.dto.request.UpdateShiftRequest;
import com.example.HospitalBE.shift.dto.response.ShiftResponse;
import com.example.HospitalBE.shift.entity.Shift;
import com.example.HospitalBE.shift.mapper.ShiftMapper;
import com.example.HospitalBE.shift.repository.ShiftRepository;
import com.example.HospitalBE.schedule.generation.repository.ScheduleAssigmentRepository;
import com.example.HospitalBE.shift.service.ShiftService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShiftServiceImpl implements ShiftService {
    private final ShiftRepository shiftRepository;
    private final ShiftMapper shiftMapper;
    private final ScheduleAssigmentRepository scheduleAssignmentRepository;

    @Override
    public ApiResponse<List<ShiftResponse>> getAllShifts() {
        List<ShiftResponse> shifts = shiftRepository.findAll().stream().map(shiftMapper::toShiftResponse).toList();
        return ApiResponse.success(200, "Get all shift successfully", shifts);
    }

    @Override
    public ApiResponse<ShiftResponse> getShiftById(UUID shiftId) {
        ShiftResponse shift = shiftMapper.toShiftResponse(shiftRepository.findById(shiftId).orElseThrow(
                () -> new AppException(ErrorCode.SHIFT_NOT_FOUND)
        ));
        return ApiResponse.success(200, "Get shift successfully", shift);
    }

    @Override
    @Transactional
    public ApiResponse<ShiftResponse> createShift(CreateShiftRequest request) {
        if (shiftRepository.existsByShiftCode(request.code())) {
            throw new AppException(ErrorCode.SHIFT_CODE_ALREADY_EXISTED);
        }

        if (shiftRepository.existsByShiftName(request.name())) {
            throw new AppException(ErrorCode.SHIFT_NAME_ALREADY_EXISTED);
        }

        validateShift(request);

        Shift shift = Shift
                .builder()
                .shiftCode(request.code())
                .shiftName(request.name())
                .startTime(request.startTime())
                .endTime(request.endTime())
                .overnight(request.overnight())
                .durationMinutes(request.durationMinutes())
                .type(request.type())
                .active(request.active())
                .build();

        shift = shiftRepository.save(shift);
        return ApiResponse.success(201, "Create shift successfully", shiftMapper.toShiftResponse(shift));
    }

    @Override
    @Transactional
    public ApiResponse<ShiftResponse> updateShift(UUID shiftId, UpdateShiftRequest shift) {
        Shift shiftEntity = shiftRepository.findById(shiftId).orElseThrow(() -> new AppException(ErrorCode.SHIFT_NOT_FOUND));

        shiftEntity.setShiftCode(shift.code());
        shiftEntity.setShiftName(shift.name());
        shiftEntity.setStartTime(shift.startTime());
        shiftEntity.setEndTime(shift.endTime());
        shiftEntity.setOvernight(shift.overnight());
        shiftEntity.setDurationMinutes(shift.durationMinutes());
        shiftEntity.setType(shift.type());
        shiftEntity.setActive(shift.active());
        shiftEntity = shiftRepository.save(shiftEntity);
        return ApiResponse.success(200, "Update shift successfully", shiftMapper.toShiftResponse(shiftEntity));
    }

    @Override
    @Transactional
    public ApiResponse<Object> deleteShift(UUID shiftId) {
        if(!shiftRepository.existsById(shiftId)){
            throw new AppException(ErrorCode.SHIFT_NOT_FOUND);
        }
        // A shift referenced by a schedule assignment has a foreign key with NO_ACTION,
        // so deleting it would raise an SQL error. Refuse it explicitly instead.
        if (scheduleAssignmentRepository.existsByShift_ShiftId(shiftId)) {
            throw new AppException(ErrorCode.SHIFT_IN_USE);
        }
        shiftRepository.deleteById(shiftId);
        return ApiResponse.success(200, "Delete shift successfully", null);
    }

    private void validateShift(CreateShiftRequest request) {
        LocalTime start = request.startTime();
        LocalTime end = request.endTime();

        if (!request.overnight() && !end.isAfter(start)) {
            throw new AppException(ErrorCode.INVALID_SHIFT_TIME);
        }

        long actualDurationMinutes;
        if (request.overnight()) {
            // Ca qua đêm: (từ start đến 23:59:59 + 1 phút) + (từ 00:00:00 đến end)
            actualDurationMinutes = ChronoUnit.MINUTES.between(start, LocalTime.MAX) + 1
                    + ChronoUnit.MINUTES.between(LocalTime.MIN, end);
        } else {
            actualDurationMinutes = ChronoUnit.MINUTES.between(start, end);
        }

        if (actualDurationMinutes != request.durationMinutes()) {
            System.out.println("Actual duration: " + actualDurationMinutes + ", Provided duration: " + request.durationMinutes());
            throw new AppException(ErrorCode.INVALID_SHIFT_DURATION);
        }
    }
}
