package com.example.HospitalBE.department_manager.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.department_manager.repository.DepartmentManagerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * Resolves the department manager that is bound to the current JWT.
 *
 * <p>The department scope used by authorization checks is derived from the token authority
 * (ROLE_DEPARTMENTMANAGER), not from the profile returned by /user/getme, because a user can
 * hold several roles.</p>
 */
@Service
@RequiredArgsConstructor
public class CurrentDepartmentManagerService {

    public static final String DEPARTMENT_MANAGER_AUTHORITY = "ROLE_DEPARTMENT_MANAGER";

    private final DepartmentManagerRepository departmentManagerRepository;

    public boolean isDepartmentManager() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(DEPARTMENT_MANAGER_AUTHORITY::equals);
    }

    @Transactional(readOnly = true)
    public Optional<DepartmentManager> findCurrent() {
        if (!isDepartmentManager()) {
            return Optional.empty();
        }
        String email = resolveEmail();
        if (email == null) {
            return Optional.empty();
        }
        return departmentManagerRepository.findByUser_Email(email);
    }

    /**
     * Returns the department id that must be enforced for the caller when the caller is a
     * department manager. Returns {@code null} for every other role (no restriction).
     *
     * <p>A department manager that is not attached to a department has no scope and must not
     * be able to manage any doctor, so the lookup fails instead of returning an empty scope.</p>
     */
    @Transactional(readOnly = true)
    public UUID findScopeDepartmentId() {
        if (!isDepartmentManager()) {
            return null;
        }
        // The caller has the department-manager authority, so a missing manager profile
        // must fail closed instead of silently removing the department scope.
        DepartmentManager manager = findCurrent()
                .orElseThrow(() -> new AppException(ErrorCode.DEPARTMENT_MANAGER_HAS_NO_DEPARTMENT));
        if (manager.getDepartment() == null) {
            throw new AppException(ErrorCode.DEPARTMENT_MANAGER_HAS_NO_DEPARTMENT);
        }
        return manager.getDepartment().getDepartmentId();
    }

    private String resolveEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return null;
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof Jwt jwt) {
            return jwt.getSubject();
        }
        return authentication.getName();
    }
}
