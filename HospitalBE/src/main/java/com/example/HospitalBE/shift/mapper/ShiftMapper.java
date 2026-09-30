package com.example.HospitalBE.shift.mapper;

import com.example.HospitalBE.shift.dto.response.ShiftResponse;
import com.example.HospitalBE.shift.entity.Shift;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ShiftMapper {

    ShiftResponse toShiftResponse(Shift shift);

    List<ShiftResponse> toShiftResponseList(List<Shift> shifts);
}
