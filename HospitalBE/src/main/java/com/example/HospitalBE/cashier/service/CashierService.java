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
import org.springframework.web.multipart.MultipartFile;
import com.example.HospitalBE.utils.ExcelHelper;

import com.example.HospitalBE.cashier.dto.response.CashierResponse;
import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.user.enums.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;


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
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTED);
        }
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
    @Transactional
    public void importCashiers(MultipartFile file) {
        List<String> savedFiles = new ArrayList<>();
        try {
            List<CashierCreateRequest> requests =
                    ExcelHelper.excelToCashiers(file.getInputStream());
            Role cashierRole = roleRepository.findByRoleName("CASHIER")
                    .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
            List<User> users = cashierMapper.toUserList(requests);
            List<Cashier> cashiers = cashierMapper.toCashierList(requests);
            for (int i = 0; i < users.size(); i++) {
                User user = users.get(i);
                user.setPassword(
                        passwordEncoder.encode(user.getPassword())
                );
                user.setRoles(Collections.singletonList(cashierRole));
                String avatarUrl = requests.get(i).getAvatarUrl();
                if (avatarUrl != null && !avatarUrl.isEmpty()) {
                    String savedAvatar =
                            fileStorageService.saveFileFromUrl(avatarUrl);
                    user.setAvatar(savedAvatar);
                    savedFiles.add(savedAvatar);
                }
                User savedUser = userRepository.save(user);
                Cashier cashier = cashiers.get(i);
                cashier.setUser(savedUser);
                cashierRepository.save(cashier);
            }
        } catch (Exception e) {
            for (String filePath : savedFiles) {
                try {
                    fileStorageService.deleteFile(filePath);
                } catch (Exception deleteEx) {
                    System.err.println("Failed to delete file: " + filePath);
                }
            }
            throw new AppException(ErrorCode.IMPORT_CASHIER_FAILED);
        }
    }


    public PageResponse<CashierResponse> getCashiers(PageRequest pageRequest) {
        String search = (pageRequest.getSearch() != null && !pageRequest.getSearch().trim().isEmpty())
                ? pageRequest.getSearch().trim()
                : null;

        UserStatus userStatus = null;
        String statusStr = pageRequest.getStatus();
        if (statusStr != null && !statusStr.trim().isEmpty()) {
            try {
                userStatus = UserStatus.valueOf(statusStr.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new AppException(ErrorCode.INVALID_STATUS);
            }
        }

        Sort.Direction direction = "ASC".equalsIgnoreCase(pageRequest.getSortDirection())
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;

        Pageable pageable = org.springframework.data.domain.PageRequest.of(
                pageRequest.getPage(),
                pageRequest.getSize(),
                Sort.by(direction, "user.createdAt")
        );

        Page<Cashier> cashierPage = cashierRepository.findAllCashiers(search, userStatus, pageable);
        List<CashierResponse> responses = cashierMapper.toCashierResponseList(cashierPage.getContent());
        return PageResponse.from(cashierPage, responses);
    }
}

