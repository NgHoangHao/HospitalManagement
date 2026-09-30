package com.example.HospitalBE.shift.service;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.shift.dto.request.CreateShiftRequest;
import com.example.HospitalBE.shift.dto.request.UpdateShiftRequest;
import com.example.HospitalBE.shift.dto.response.ShiftResponse;

import java.util.List;
import java.util.UUID;

public interface ShiftService {
    ApiResponse<List<ShiftResponse>> getAllShifts();
    ApiResponse<ShiftResponse> getShiftById(UUID shiftId);
    ApiResponse<ShiftResponse> createShift(CreateShiftRequest shift);
    ApiResponse<ShiftResponse> updateShift(UUID shiftId, UpdateShiftRequest shift);
    ApiResponse<Object> deleteShift(UUID shiftId);

}
