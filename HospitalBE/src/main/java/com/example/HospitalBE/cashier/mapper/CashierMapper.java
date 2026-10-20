package com.example.HospitalBE.cashier.mapper;

import com.example.HospitalBE.cashier.dto.request.CashierCreateRequest;
import com.example.HospitalBE.cashier.entity.Cashier;
import com.example.HospitalBE.user.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import com.example.HospitalBE.cashier.dto.response.CashierResponse;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CashierMapper {

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "password", constant = "12345678")
    @Mapping(target = "status", constant = "ACTIVE")
    @Mapping(target = "avatar", ignore = true)
    @Mapping(target = "roles", ignore = true)
    User toUser(CashierCreateRequest request);

    @Mapping(target = "user", ignore = true)
    @Mapping(target = "userId", ignore = true)
    Cashier toCashier(CashierCreateRequest request);

    List<User> toUserList(List<CashierCreateRequest> requests);
    
    List<Cashier> toCashierList(List<CashierCreateRequest> requests);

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
    @Mapping(target = "createdAt", source = "user.createdAt")
    @Mapping(target = "updatedAt", source = "user.updatedAt")
    CashierResponse toCashierResponse(Cashier cashier);

    List<CashierResponse> toCashierResponseList(List<Cashier> cashiers);
}

