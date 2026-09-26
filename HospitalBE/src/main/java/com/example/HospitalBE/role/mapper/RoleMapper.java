package com.example.HospitalBE.role.mapper;

import com.example.HospitalBE.role.dto.RoleResponse;
import com.example.HospitalBE.role.entity.Role;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface RoleMapper {

    RoleResponse toRoleResponse(Role role);

}
