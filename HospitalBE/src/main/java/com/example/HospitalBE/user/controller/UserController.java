package com.example.HospitalBE.user.controller;

import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.user.dto.response.GetMeResponse;
import com.example.HospitalBE.user.dto.response.UserListItemResponse;
import com.example.HospitalBE.user.dto.response.UserSummaryResponse;
import com.example.HospitalBE.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import com.example.HospitalBE.user.dto.resquest.UpdateProfileRequest;
import jakarta.validation.Valid;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/getme")
    public ApiResponse<GetMeResponse> getMe(@AuthenticationPrincipal Jwt jwt) {
        String email = jwt.getSubject();
        GetMeResponse response = userService.getMe(email);
        return ApiResponse.success(200, "Get user info successfully", response);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/page")
    public ApiResponse<PageResponse<UserListItemResponse>> getUsersPage(
            @RequestBody(required = false) PageRequest pageRequest) {
        PageResponse<UserListItemResponse> response = userService.getUsersPage(pageRequest);
        return ApiResponse.success(200, "Get users successfully", response);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/summary")
    public ApiResponse<UserSummaryResponse> getUserSummary() {
        UserSummaryResponse response = userService.getUserSummary();
        return ApiResponse.success(200, "Get user summary successfully", response);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{userId}")
    public ApiResponse<Void> deleteUser(@PathVariable UUID userId) {
        userService.deleteUser(userId);
        return ApiResponse.success(200, "User deleted successfully", null);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("soft-delete/{userId}")
    public ApiResponse<Void> softDeleteUser(@PathVariable UUID userId) {
        userService.softDeleteUser(userId);
        return ApiResponse.success(200, "User deleted successfully", null);
    }

    @PutMapping("/profile")
    public ApiResponse<GetMeResponse> updateProfile(@AuthenticationPrincipal Jwt jwt, @ModelAttribute @Valid UpdateProfileRequest request) {
        String email = jwt.getSubject();
        GetMeResponse response = userService.updateProfile(email, request);
        return ApiResponse.success(200, "Profile updated successfully", response);
    }
}
