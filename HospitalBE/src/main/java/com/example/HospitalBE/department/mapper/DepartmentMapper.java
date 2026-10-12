package com.example.HospitalBE.department.mapper;

import com.example.HospitalBE.department.dto.request.DepartmentRequest;
import com.example.HospitalBE.department.dto.response.DepartmentResponse;
import com.example.HospitalBE.department.entity.Department;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface DepartmentMapper {

    DepartmentResponse toDepartmentResponse(Department department);

    @Mapping(target = "departmentId", ignore = true)
    @Mapping(target = "imageUrl", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "rooms", ignore = true)
    @Mapping(target = "doctors", ignore = true)
    @Mapping(target = "departmentManagers", ignore = true)
    @Mapping(target = "services", ignore = true)
    Department toDepartment(DepartmentRequest request);

    @Mapping(target = "departmentId", ignore = true)
    @Mapping(target = "imageUrl", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "rooms", ignore = true)
    @Mapping(target = "doctors", ignore = true)
    @Mapping(target = "departmentManagers", ignore = true)
    @Mapping(target = "services", ignore = true)
    void updateDepartmentFromRequest(DepartmentRequest request, @MappingTarget Department department);
}
