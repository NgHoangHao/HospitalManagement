package com.example.HospitalBE.admin.controller;

import com.example.HospitalBE.admin.dto.request.AdminCreateRequest;
import com.example.HospitalBE.admin.service.AdminService;
import com.example.HospitalBE.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @PostMapping( consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createAdmin(@Valid @ModelAttribute AdminCreateRequest request) {
        adminService.createAdmin(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Admin created successfully", null);
    }
}
