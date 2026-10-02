package com.example.HospitalBE.department_manager.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.department.repository.DepartmentRepository;
import com.example.HospitalBE.department_manager.dto.request.DepartmentManagerCreateRequest;
import com.example.HospitalBE.department_manager.mapper.DepartmentManagerMapper;
import com.example.HospitalBE.department_manager.repository.DepartmentManagerRepository;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.role.entity.Role;
import com.example.HospitalBE.role.repository.RoleRepository;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.repository.UserRepository;
import com.example.HospitalBE.utils.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

@Service
@RequiredArgsConstructor
public class DepartmentManagerService {

    private final DepartmentManagerRepository departmentManagerRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final FileStorageService fileStorageService;
    private final DepartmentManagerMapper departmentManagerMapper;
    private final PasswordEncoder passwordEncoder;
    private final DepartmentRepository departmentRepository;

    @Transactional
    public void createDepartmentManager(DepartmentManagerCreateRequest request) {
        Role managerRole = roleRepository.findByRoleName("DEPARTMENT_MANAGER")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_NOT_FOUND));
        User user = departmentManagerMapper.toUser(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(Collections.singletonList(managerRole));
        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }
        user = userRepository.save(user);
        DepartmentManager departmentManager = departmentManagerMapper.toDepartmentManager(request);
        departmentManager.setUser(user);
        departmentManager.setDepartment(department);
        departmentManagerRepository.save(departmentManager);
    }
}
