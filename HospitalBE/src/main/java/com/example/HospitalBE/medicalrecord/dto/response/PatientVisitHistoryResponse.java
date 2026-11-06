package com.example.HospitalBE.medicalrecord.dto.response;

import com.example.HospitalBE.medicalrecord.enums.MedicalRecordStatus;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** One past visit of a patient, used by the doctor's history panel. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class PatientVisitHistoryResponse {
    private UUID recordId;
    private String recordCode;
    private LocalDateTime visitDate;
    private String doctorName;
    private String departmentName;
    private MedicalRecordStatus status;
    private String diagnosis;
    private String treatmentPlan;
    private String notes;
    private long testResultCount;
    private List<ServiceEntry> services = new ArrayList<>();
    private List<PrescriptionEntry> prescriptions = new ArrayList<>();

    @Data
    @JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
    public static class ServiceEntry {
        private UUID serviceId;
        private String serviceName;
        private int quantity;
        private BigDecimal unitPrice;
    }

    @Data
    @JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
    public static class PrescriptionEntry {
        private String medicineName;
        private int quantity;
        private String instruction;
    }
}
