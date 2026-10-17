package com.example.HospitalBE.service.mapper;

import com.example.HospitalBE.service.dto.response.ServiceResponse;
import com.example.HospitalBE.service.entity.Service;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ServiceMapper {
    @Mapping(target = "departmentId", source = "department.departmentId")
    @Mapping(target = "departmentName", source = "department.departmentName")
    ServiceResponse toResponse(Service service);

    List<ServiceResponse> toResponseList(List<Service> services);
}
