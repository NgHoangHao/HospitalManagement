package com.example.HospitalBE.admin.controller;

import com.example.HospitalBE.admin.dto.request.AdminCreateRequest;
import com.example.HospitalBE.admin.service.AdminService;
import com.example.HospitalBE.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final UserRepository userRepository;

    private void checkAdminRole() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        boolean isAdmin = user.getRoles().stream()
                .anyMatch(r -> "ADMIN".equals(r.getRoleName()));
        if (!isAdmin) {
            throw new AppException(ErrorCode.FORBIDDEN);
        }
    }

//    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping( consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Void> createAdmin(@Valid @ModelAttribute AdminCreateRequest request) {
//        checkAdminRole();
        adminService.createAdmin(request);
        return ApiResponse.success(HttpStatus.OK.value(), "Admin created successfully", null);
    }
}
