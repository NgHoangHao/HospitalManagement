package com.example.HospitalBE.medicalrecord.controller;

import com.example.HospitalBE.common.page.PageRequest;
import com.example.HospitalBE.common.page.PageResponse;
import com.example.HospitalBE.common.response.ApiResponse;
import com.example.HospitalBE.medicalrecord.dto.request.CancelRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultCreateRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultItemRequest;
import com.example.HospitalBE.medicalrecord.dto.request.TestResultUpdateRequest;
import com.example.HospitalBE.medicalrecord.dto.response.ResultResponse;
import com.example.HospitalBE.medicalrecord.dto.response.TestResultResponse;
import com.example.HospitalBE.medicalrecord.service.TestResultService;
import com.example.HospitalBE.utils.WebDataBinderUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/test-results")
@RequiredArgsConstructor
public class TestResultController {

    private final TestResultService testResultService;

    @InitBinder
    public void initBinder(WebDataBinder binder) {
        WebDataBinderUtil.registerJsonListEditor(binder, "items", TestResultItemRequest.class);
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<TestResultResponse> create(@Valid @ModelAttribute TestResultCreateRequest request) {
        return ApiResponse.success(HttpStatus.CREATED.value(), "Test result created successfully",
                testResultService.create(request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<TestResultResponse> createJson(@Valid @RequestBody TestResultCreateRequest request) {
        return ApiResponse.success(HttpStatus.CREATED.value(), "Test result created successfully",
                testResultService.create(request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/page")
    public ApiResponse<PageResponse<TestResultResponse>> getPage(@RequestBody PageRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test results fetched successfully",
                testResultService.getPage(request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/{id}")
    public ApiResponse<TestResultResponse> getById(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test result fetched successfully",
                testResultService.getById(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @GetMapping("/record/{recordId}")
    public ApiResponse<List<TestResultResponse>> getByRecord(@PathVariable UUID recordId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test results fetched successfully",
                testResultService.getByRecord(recordId, false));
    }

    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/my/record/{recordId}")
    public ApiResponse<List<TestResultResponse>> getMyRecordResults(@PathVariable UUID recordId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test results fetched successfully",
                testResultService.getMyRecordResults(recordId));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN','PATIENT')")
    @GetMapping("/medical-record/{medicalRecordId}")
    public ApiResponse<List<ResultResponse>> getResultByMedicalRecordId(@PathVariable UUID medicalRecordId) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test results fetched successfully",
                testResultService.getResultByMedicalRecordId(medicalRecordId));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PutMapping("/{id}")
    public ApiResponse<TestResultResponse> update(@PathVariable UUID id,
                                                  @Valid @RequestBody TestResultUpdateRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test result updated successfully",
                testResultService.update(id, request));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/{id}/verify")
    public ApiResponse<TestResultResponse> verify(@PathVariable UUID id) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test result verified successfully",
                testResultService.verify(id));
    }

    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    @PostMapping("/{id}/cancel")
    public ApiResponse<TestResultResponse> cancel(@PathVariable UUID id,
                                                  @Valid @RequestBody CancelRequest request) {
        return ApiResponse.success(HttpStatus.OK.value(), "Test result cancelled successfully",
                testResultService.cancel(id, request));
    }
}
