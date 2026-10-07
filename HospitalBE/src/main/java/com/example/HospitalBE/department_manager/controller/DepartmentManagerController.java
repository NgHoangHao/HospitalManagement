package com.example.HospitalBE.department_manager.controller;

import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.department_manager.dto.request.DepartmentManagerCreateRequest;
import com.example.HospitalBE.department_manager.service.DepartmentManagerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.example.HospitalBE.utils.ExcelHelper;

@RestController
@RequestMapping("/api/v1/department-manager")
@RequiredArgsConstructor
public class DepartmentManagerController {

    private final DepartmentManagerService departmentManagerService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createDepartmentManager(@Valid @ModelAttribute DepartmentManagerCreateRequest request) {
        departmentManagerService.createDepartmentManager(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Department manager created successfully", null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> importDepartmentManagers(@RequestParam("file") MultipartFile file) {
        if (!ExcelHelper.hasExcelFormat(file)) {
            return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Please upload an excel file!");
        }
        departmentManagerService.importDepartmentManagers(file);
        return ApiResponse.success(HttpStatus.OK.value(), "Department managers imported successfully", null);
    }
}
