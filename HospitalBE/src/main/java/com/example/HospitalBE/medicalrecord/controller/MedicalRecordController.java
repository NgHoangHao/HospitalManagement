package com.example.HospitalBE.medicalrecord.controller;

import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.MedicalRecordUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordResponse;
import com.example.HospitalBE.medicalrecord.dto.response.MedicalRecordSummaryResponse;
import com.example.HospitalBE.medicalrecord.dto.response.RecordResponse;
import com.example.HospitalBE.medicalrecord.dto.response.PatientVisitHistoryResponse;
import com.example.HospitalBE.medicalrecord.service.MedicalRecordService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/medical-records")
@RequiredArgsConstructor
public class MedicalRecordController {

    private final MedicalRecordService medicalRecordService;

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping
    public ApiResponse<MedicalRecordResponse> create(@Valid @RequestBody MedicalRecordCreateRequest request) {
        return ApiResponse.success(HttpStatus.CREATED.value(), "Medical record created successfully",
                medicalRecordService.create(request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/page")
    public ApiResponse<PageResponse<MedicalRecordSummaryResponse>> getPage(@RequestBody PageRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical records fetched successfully",
                medicalRecordService.getPage(request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/{id}")
    public ApiResponse<MedicalRecordResponse> getById(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical record fetched successfully",
                medicalRecordService.getById(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<MedicalRecordResponse> update(@PathVariable UUID id,
                                                     @Valid @RequestBody MedicalRecordUpdateRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical record updated successfully",
                medicalRecordService.update(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/{id}/confirm")
    public ApiResponse<MedicalRecordResponse> confirm(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical record confirmed successfully",
                medicalRecordService.confirm(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/{id}/cancel")
    public ApiResponse<MedicalRecordResponse> cancel(@PathVariable UUID id,
                                                     @Valid @RequestBody CancelRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical record cancelled successfully",
                medicalRecordService.cancel(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/patient/{patientId}")
    public ApiResponse<List<PatientVisitHistoryResponse>> getPatientHistory(@PathVariable UUID patientId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Patient history fetched successfully",
                medicalRecordService.getPatientHistory(patientId));
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my")
    public ApiResponse<List<MedicalRecordSummaryResponse>> getMyRecords() {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical records fetched successfully",
                medicalRecordService.getMyRecords());
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my/{id}")
    public ApiResponse<MedicalRecordResponse> getMyRecord(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Medical record fetched successfully",
                medicalRecordService.getMyRecord(id));
    }

    @PreAuthorize("hasRole('PATIENT')")
    @PostMapping("/page-by-patient")
    public ApiResponse<PageResponse<RecordResponse>> getListMedicalRecordByPatient(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody PageRequest request
    ) {
        UUID patientId = UUID.fromString(jwt.getClaimAsString("userId"));
        PageResponse<RecordResponse> responses = medicalRecordService.getListMedicalRecordByPatient(request, patientId);
        return ApiResponse.success(HttpStatus.OK.value(), "Get list medical record successfully", responses);
    }
}
