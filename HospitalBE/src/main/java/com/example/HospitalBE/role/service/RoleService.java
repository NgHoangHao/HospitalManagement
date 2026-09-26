package com.example.HospitalBE.role.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.role.dto.CreateRoleDTO;
import com.example.HospitalBE.role.dto.RoleResponse;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.mapper.RoleMapper;
import com.example.HospitalBE.role.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class RoleService {

    private final RoleRepository roleRepository;
    private final RoleMapper roleMapper;

    // CREATE ROLE
    public RoleResponse createRole(CreateRoleDTO request) {
        String roleName = request.getRoleName().trim();
        if (roleRepository.existsByRoleNameIgnoreCase(roleName)) {
            throw new AppException(ErrorCode.ROLE_IS_EXISTED);
        }
        Role role = Role.builder()
                .roleName(roleName)
                .description(request.getDescription())
                .build();
        Role savedRole = roleRepository.save(role);
        return roleMapper.toRoleResponse(savedRole);
    }


    // GET ALL ROLES
    @Transactional(readOnly = true)
    public List<RoleResponse> getAllRoles() {
        return roleRepository.findAll()
                .stream()
                .map(roleMapper::toRoleResponse)
                .toList();
    }

    // GET ROLE BY ID
    @Transactional(readOnly = true)
    public RoleResponse getRoleById(UUID roleId) {

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() ->
                        new AppException(ErrorCode.ROLE_NOT_FOUND)
                );

        return roleMapper.toRoleResponse(role);
    }

    // UPDATE ROLE
    public RoleResponse updateRole(
            UUID roleId,
            CreateRoleDTO request
    ) {

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() ->
                        new AppException(ErrorCode.ROLE_NOT_FOUND)
                );
        String roleName = request.getRoleName().trim();
        if (!role.getRoleName().equalsIgnoreCase(roleName)
                && roleRepository.existsByRoleNameIgnoreCase(roleName)) {

            throw new AppException(ErrorCode.ROLE_IS_EXISTED);
        }
        role.setRoleName(roleName);
        role.setDescription(request.getDescription());
        Role updatedRole = roleRepository.save(role);
        return roleMapper.toRoleResponse(updatedRole);
    }


    // DELETE ROLE
    public void deleteRole(UUID roleId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() ->
                        new AppException(ErrorCode.ROLE_NOT_FOUND)
                );
        if (role.getUsers() != null
                && !role.getUsers().isEmpty()) {

            throw new AppException(
                    ErrorCode.ROLE_IS_USED
            );
        }

        roleRepository.delete(role);
    }
}