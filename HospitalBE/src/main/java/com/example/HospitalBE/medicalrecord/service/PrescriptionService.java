package com.example.HospitalBE.medicalrecord.service;

import com.example.HospitalBE.common.constant.ErrorCode;
import com.example.HospitalBE.common.exception.AppException;
import com.example.HospitalBE.medicalrecord.dto.request.PrescriptionDetailRequest;
import com.example.HospitalBE.medicalrecord.dto.request.PrescriptionRequest;
import com.example.HospitalBE.medicalrecord.dto.response.PrescriptionResponse;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.Prescription;
import com.example.HospitalBE.medicalrecord.entity.PrescriptionDetail;
import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.example.HospitalBE.medicalrecord.mapper.PrescriptionMapper;
import com.example.HospitalBE.medicalrecord.repository.PrescriptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final MedicalRecordService medicalRecordService;
    private final MedicalRecordAccessService accessService;
    private final PrescriptionMapper prescriptionMapper;

    @Transactional
    public PrescriptionResponse create(PrescriptionRequest request) {
        if (request.getMedicalId() == null) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_NOT_FOUND);
        }
        if (request.getPrescriptionDetail() == null || request.getPrescriptionDetail().isEmpty()) {
            throw new AppException(ErrorCode.PRESCRIPTION_DETAIL_REQUIRED);
        }

        MedicalRecord record = medicalRecordService.requireRecord(request.getMedicalId());
        accessService.requireManageAccess(record);

        if (record.getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }
        if (prescriptionRepository.existsByMedicalRecordRecordId(record.getRecordId())) {
            throw new AppException(ErrorCode.PRESCRIPTION_ALREADY_EXISTS);
        }

        Prescription prescription = Prescription.builder()
                .medicalRecord(record)
                .details(new ArrayList<>())
                .build();

        applyDetails(prescription, request.getPrescriptionDetail());

        Prescription saved = prescriptionRepository.save(prescription);
        log.info("Prescription created id={}, recordId={}", saved.getPrescriptionId(), record.getRecordId());
        return prescriptionMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PrescriptionResponse getById(UUID id) {
        Prescription prescription = requirePrescription(id);
        MedicalRecord record = prescription.getMedicalRecord();
        if (accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)) {
            accessService.requirePatientAccess(record);
        } else {
            accessService.requireReadAccess(record);
        }
        return prescriptionMapper.toResponse(prescription);
    }

    @Transactional(readOnly = true)
    public PrescriptionResponse getByRecordId(UUID medicalId) {
        MedicalRecord record = medicalRecordService.requireRecord(medicalId);
        if (accessService.hasAuthority(MedicalRecordAccessService.PATIENT_AUTHORITY)) {
            accessService.requirePatientAccess(record);
        } else {
            accessService.requireReadAccess(record);
        }
        Prescription prescription = prescriptionRepository.findDetailByRecordId(medicalId)
                .orElseThrow(() -> new AppException(ErrorCode.PRESCRIPTION_NOT_FOUND));
        return prescriptionMapper.toResponse(prescription);
    }

    @Transactional
    public PrescriptionResponse update(UUID id, PrescriptionRequest request) {
        if (request.getPrescriptionDetail() == null || request.getPrescriptionDetail().isEmpty()) {
            throw new AppException(ErrorCode.PRESCRIPTION_DETAIL_REQUIRED);
        }

        Prescription prescription = requirePrescription(id);
        MedicalRecord record = prescription.getMedicalRecord();
        accessService.requireManageAccess(record);

        if (record.getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }

        applyDetails(prescription, request.getPrescriptionDetail());

        Prescription saved = prescriptionRepository.save(prescription);
        log.info("Prescription updated id={}, recordId={}", saved.getPrescriptionId(), record.getRecordId());
        return prescriptionMapper.toResponse(saved);
    }

    @Transactional
    public void delete(UUID id) {
        Prescription prescription = requirePrescription(id);
        MedicalRecord record = prescription.getMedicalRecord();
        accessService.requireManageAccess(record);

        if (record.getStatus() == MedicalRecordStatus.CANCELLED) {
            throw new AppException(ErrorCode.MEDICAL_RECORD_ALREADY_CANCELLED);
        }

        record.setPrescription(null);
        prescriptionRepository.delete(prescription);
        log.info("Prescription deleted id={}, recordId={}", prescription.getPrescriptionId(), record.getRecordId());
    }

    private Prescription requirePrescription(UUID id) {
        return prescriptionRepository.findDetailById(id)
                .or(() -> prescriptionRepository.findDetailByRecordId(id))
                .orElseThrow(() -> new AppException(ErrorCode.PRESCRIPTION_NOT_FOUND));
    }

    private void applyDetails(Prescription prescription, List<PrescriptionDetailRequest> detailRequests) {
        if (prescription.getDetails() == null) {
            prescription.setDetails(new ArrayList<>());
        } else {
            prescription.getDetails().clear();
        }
        for (PrescriptionDetailRequest detailRequest : detailRequests) {
            PrescriptionDetail detail = prescriptionMapper.toDetailEntity(detailRequest);
            detail.setPrescription(prescription);
            prescription.getDetails().add(detail);
        }
    }
}

