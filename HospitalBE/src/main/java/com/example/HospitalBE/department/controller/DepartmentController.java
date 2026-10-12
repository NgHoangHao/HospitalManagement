package com.example.HospitalBE.department.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department.dto.request.DepartmentRequest;
import com.example.HospitalBE.department.dto.response.DepartmentResponse;
import com.example.HospitalBE.department.enums.DepartmentStatus;
import com.example.HospitalBE.department.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/get-all")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getAllDepartments(){
        return ResponseEntity.ok(
          departmentService.getAllDepartments()
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getDepartmentById(@PathVariable("id") UUID departmentId){
        return ResponseEntity.ok(
          departmentService.getDepartmentById(departmentId)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Object>> createDepartment(@Valid @ModelAttribute DepartmentRequest request, @RequestPart(value = "image", required = false)MultipartFile image){
        return ResponseEntity.ok(
          departmentService.createDepartment(request)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Object>> updateDepartment(@PathVariable("id") UUID departmentId, @Valid @ModelAttribute DepartmentRequest request){
        return ResponseEntity.ok(
          departmentService.updateDepartment(departmentId, request)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> deleteDepartment(@PathVariable("id") UUID departmentId){
        return ResponseEntity.ok(
          departmentService.deleteDepartment(departmentId)
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping(value = "/{id}")
    public ResponseEntity<ApiResponse<Object>> updateDepartmentStatus(@PathVariable("id") UUID departmentId, @RequestBody DepartmentStatus status){
        return ResponseEntity.ok(
          departmentService.updateDepartmentStatus(departmentId, status)
        );
    }
}
