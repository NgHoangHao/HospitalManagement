package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class PrescriptionResponse {

    private UUID prescriptionId;

    private UUID medicalId;

    private String medicineName;

    private Integer quantity;

    private String instruction;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private List<PrescriptionDetailResponse> prescriptionDetail;
}
