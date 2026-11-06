package com.example.HospitalBE.medicalrecord.mapper;

import com.example.HospitalBE.medicalrecord.dto.response.ResultResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultHistoryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultItemResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultResponse;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.medicalrecord.entity.TestResultItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TestResultMapper {

    @Mapping(target = "medicalRecordId", source = "medicalRecord.recordId")
    @Mapping(target = "recordCode", source = "medicalRecord.recordCode")
    @Mapping(target = "performedByName", ignore = true)
    @Mapping(target = "verifiedByName", ignore = true)
    @Mapping(target = "items", ignore = true)
    @Mapping(target = "history", ignore = true)
    TestResultResponse toResponse(TestResult testResult);

    @Mapping(target = "medicalRecordId", source = "medicalRecord.recordId")
    @Mapping(target = "recordCode", source = "medicalRecord.recordCode")
    @Mapping(target = "items", ignore = true)
    ResultResponse toResultResponse(TestResult testResult);

    TestResultItemResponse toItemResponse(TestResultItem item);

    List<TestResultItemResponse> toItemResponseList(List<TestResultItem> items);

    TestResultHistoryResponse toHistoryResponse(TestResultHistory history);

    List<TestResultHistoryResponse> toHistoryResponseList(List<TestResultHistory> histories);
}
