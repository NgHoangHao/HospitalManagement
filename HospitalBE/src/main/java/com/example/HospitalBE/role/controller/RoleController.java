package com.example.HospitalBE.role.controller;



import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.role.dto.CreateRoleDTO;
import com.example.HospitalBE.role.dto.RoleResponse;
import com.example.HospitalBE.role.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    // =========================
    // CREATE
    // =========================
    @PostMapping
    public ResponseEntity<ApiResponse<RoleResponse>> createRole(
            @Valid @RequestBody CreateRoleDTO request
    ) {

        RoleResponse result = roleService.createRole(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                HttpStatus.CREATED.value(),
                                "Create role successfully",
                                result
                        )
                );
    }

    // =========================
    // GET ALL
    // =========================
    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getAllRoles() {

        List<RoleResponse> result = roleService.getAllRoles();

        return ResponseEntity.ok(
                ApiResponse.success(
                        HttpStatus.OK.value(),
                        "Get roles successfully",
                        result
                )
        );
    }

    // =========================
    // GET BY ID
    // =========================
    @GetMapping("/{roleId}")
    public ResponseEntity<ApiResponse<RoleResponse>> getRoleById(
            @PathVariable UUID roleId
    ) {

        RoleResponse result = roleService.getRoleById(roleId);

        return ResponseEntity.ok(
                ApiResponse.success(
                        HttpStatus.OK.value(),
                        "Get role successfully",
                        result
                )
        );
    }

    // =========================
    // UPDATE
    // =========================
    @PutMapping("/{roleId}")
    public ResponseEntity<ApiResponse<RoleResponse>> updateRole(
            @PathVariable UUID roleId,
            @Valid @RequestBody CreateRoleDTO request
    ) {

        RoleResponse result =
                roleService.updateRole(roleId, request);

        return ResponseEntity.ok(
                ApiResponse.success(
                        HttpStatus.OK.value(),
                        "Update role successfully",
                        result
                )
        );
    }

    // =========================
    // DELETE
    // =========================
    @DeleteMapping("/{roleId}")
    public ResponseEntity<ApiResponse<Void>> deleteRole(
            @PathVariable UUID roleId
    ) {

        roleService.deleteRole(roleId);

        return ResponseEntity.ok(
                ApiResponse.success(
                        HttpStatus.OK.value(),
                        "Delete role successfully",
                        null
                )
        );
    }
}
