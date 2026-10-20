package com.example.HospitalBE.department_manager.mapper;

import com.example.HospitalBE.department_manager.dto.request.DepartmentManagerCreateRequest;
import com.example.HospitalBE.department_manager.dto.response.DepartmentManagerResponse;
import com.example.HospitalBE.department_manager.entity.DepartmentManager;
import com.example.HospitalBE.user.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface DepartmentManagerMapper {

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "password", constant = "12345678")
    @Mapping(target = "status", constant = "ACTIVE")
    @Mapping(target = "avatar", ignore = true)
    @Mapping(target = "roles", ignore = true)
    User toUser(DepartmentManagerCreateRequest request);

    @Mapping(target = "user", ignore = true)
    @Mapping(target = "userId", ignore = true)
    DepartmentManager toDepartmentManager(DepartmentManagerCreateRequest request);

    List<User> toUserList(List<DepartmentManagerCreateRequest> requests);

    List<DepartmentManager> toDepartmentManagerList(List<DepartmentManagerCreateRequest> requests);

    @Mapping(target = "userId", source = "userId")
    @Mapping(target = "employeeCode", source = "employeeCode")
    @Mapping(target = "fullName", source = "user.fullName")
    @Mapping(target = "email", source = "user.email")
    @Mapping(target = "phone", source = "user.phone")
    @Mapping(target = "dateOfBirth", source = "user.dateOfBirth")
    @Mapping(target = "gender", source = "user.gender")
    @Mapping(target = "address", source = "user.address")
    @Mapping(target = "avatar", source = "user.avatar")
    @Mapping(target = "status", source = "user.status")
    @Mapping(target = "departmentId", source = "department.departmentId")
    @Mapping(target = "departmentName", source = "department.departmentName")
    @Mapping(target = "createdAt", source = "user.createdAt")
    @Mapping(target = "updatedAt", source = "user.updatedAt")
    DepartmentManagerResponse toDepartmentManagerResponse(DepartmentManager departmentManager);

    List<DepartmentManagerResponse> toDepartmentManagerResponseList(List<DepartmentManager> departmentManagers);
}
