package com.example.HospitalBE.admin.service;

import com.example.HospitalBE.admin.dto.request.AdminCreateRequest;
import com.example.HospitalBE.admin.entity.Admin;
import com.example.HospitalBE.admin.mapper.AdminMapper;
import com.example.HospitalBE.admin.repository.AdminRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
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
public class AdminService {

    private final AdminRepository adminRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final FileStorageService fileStorageService;
    private final AdminMapper adminMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void createAdmin(AdminCreateRequest request) {
        Role adminRole = roleRepository.findByRoleName("ADMIN")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
        User user = adminMapper.toUser(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(Collections.singletonList(adminRole));
        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }
        user = userRepository.save(user);
        Admin admin = adminMapper.toAdmin(request);
        admin.setUser(user);
        adminRepository.save(admin);
    }
}
