package com.example.HospitalBE.department.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.dto.request.DepartmentRequest;
import com.example.HospitalBE.department.dto.response.DepartmentResponse;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import com.example.HospitalBE.department.service.DepartmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;

    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getAllDepartments(){
        return ResponseEntity.ok(
          departmentService.getAllDepartments()
        );
    }

    @GetMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getDepartmentById(@PathVariable("id") UUID departmentId){
        return ResponseEntity.ok(
          departmentService.getDepartmentById(departmentId)
        );
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Object>> createDepartment(@RequestBody DepartmentRequest request){
        return ResponseEntity.ok(
          departmentService.createDepartment(request)
        );
    }

    @PutMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> updateDepartment(@PathVariable("id") UUID departmentId, @RequestBody DepartmentRequest request){
        return ResponseEntity.ok(
          departmentService.updateDepartment(departmentId, request)
        );
    }

    @DeleteMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteDepartment(@PathVariable("id") UUID departmentId){
        return ResponseEntity.ok(
          departmentService.deleteDepartment(departmentId)
        );
    }

    @PatchMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> updateDepartmentStatus(@PathVariable("id") UUID departmentId, @RequestBody DepartmentStatus status){
        return ResponseEntity.ok(
          departmentService.updateDepartmentStatus(departmentId, status)
        );
    }
}
