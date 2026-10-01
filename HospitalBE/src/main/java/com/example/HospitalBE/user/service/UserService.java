package com.example.HospitalBE.user.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.user.dto.response.GetMeResponse;
import com.example.HospitalBE.user.entity.User;
import com.example.HospitalBE.user.mapper.UserMapper;
import com.example.HospitalBE.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper     userMapper;

    public GetMeResponse getMe(String email) {
        User user = userRepository.findByEmailWithRoles(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        String role = user.getRoles().stream()
                .map(r -> r.getRoleName().toUpperCase())
                .findFirst()
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));

        return switch (role) {
            case "PATIENT"           -> userMapper.toPatientResponse(user, user.getPatient());
            case "DOCTOR"            -> userMapper.toDoctorResponse(user, user.getDoctor());
            case "CASHIER"           -> userMapper.toCashierResponse(user, user.getCashier());
            case "ADMIN"             -> userMapper.toAdminResponse(user);
            case "DEPARTMENTMANAGER" -> userMapper.toDepartmentManagerResponse(user, user.getDepartmentManager());
            default -> throw new AppException(ErrorCode.ROLE_NOT_FOUND);
        };
    }
}
