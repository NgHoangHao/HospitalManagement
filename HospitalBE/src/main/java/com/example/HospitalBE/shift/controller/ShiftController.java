package com.example.HospitalBE.shift.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.shift.dto.request.CreateShiftRequest;
import com.example.HospitalBE.shift.dto.request.UpdateShiftRequest;
import com.example.HospitalBE.shift.dto.response.ShiftResponse;
import com.example.HospitalBE.shift.service.ShiftService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/shifts")
@RequiredArgsConstructor
public class ShiftController {
    private final ShiftService shiftService;

    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<ShiftResponse>>> getAllShifts(){
        return ResponseEntity.ok(shiftService.getAllShifts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ShiftResponse>> getShiftById(@PathVariable("id") UUID shiftId){
        return ResponseEntity.ok(shiftService.getShiftById(shiftId));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ShiftResponse>> createShift(@RequestBody CreateShiftRequest request){
        return ResponseEntity.ok(shiftService.createShift(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ShiftResponse>> updateShift(@PathVariable("id") UUID shiftId, @RequestBody UpdateShiftRequest request){
        return ResponseEntity.ok(shiftService.updateShift(shiftId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteShift(@PathVariable("id") UUID shiftId){
        return ResponseEntity.ok(shiftService.deleteShift(shiftId));
    }
}
