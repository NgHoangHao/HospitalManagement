package com.example.HospitalBE.medicalrecord.dto.response;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class PrescriptionDetailResponse {

    private UUID prescriptionDetailId;

    private String medicineName;

    private Integer quantity;

    private String instruction;
}

