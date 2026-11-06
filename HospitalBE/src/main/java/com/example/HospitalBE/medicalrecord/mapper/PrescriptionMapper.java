package com.example.HospitalBE.medicalrecord.mapper;

import com.example.HospitalBE.medicalrecord.dto.request.PrescriptionDetailRequest;
import com.example.HospitalBE.medicalrecord.dto.response.PrescriptionDetailResponse;
import com.example.HospitalBE.medicalrecord.dto.response.PrescriptionResponse;
import com.example.HospitalBE.medicalrecord.entity.Prescription;
import com.example.HospitalBE.medicalrecord.entity.PrescriptionDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface PrescriptionMapper {

    @Mapping(target = "medicalId", source = "medicalRecord.recordId")
    @Mapping(target = "prescriptionDetail", source = "details")
    PrescriptionResponse toResponse(Prescription prescription);

    PrescriptionDetailResponse toDetailResponse(PrescriptionDetail detail);

    List<PrescriptionDetailResponse> toDetailResponseList(List<PrescriptionDetail> details);

    PrescriptionDetail toDetailEntity(PrescriptionDetailRequest request);
}

