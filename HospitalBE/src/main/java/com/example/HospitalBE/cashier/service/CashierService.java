package com.example.HospitalBE.cashier.service;

import com.example.HospitalBE.cashier.dto.request.CashierCreateRequest;
import com.example.HospitalBE.cashier.mapper.CashierMapper;
import com.example.HospitalBE.cashier.repository.CashierRepository;
import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.cashier.entity.Cashier;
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
public class CashierService {

    private final CashierRepository cashierRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final FileStorageService fileStorageService;
    private final CashierMapper cashierMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void createCashier(CashierCreateRequest request) {
        Role cashierRole = roleRepository.findByRoleName("CASHIER")
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        User user = cashierMapper.toUser(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(Collections.singletonList(cashierRole));

        if (request.getAvatar() != null && !request.getAvatar().isEmpty()) {
            String avatarUrl = fileStorageService.saveFile(request.getAvatar());
            user.setAvatar(avatarUrl);
        }

        user = userRepository.save(user);

        Cashier cashier = cashierMapper.toCashier(request);
        cashier.setUser(user);

        cashierRepository.save(cashier);
    }
}
