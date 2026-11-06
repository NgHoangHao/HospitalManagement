package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class PrescriptionRequest {

    @JsonAlias({"medicalRecordId", "recordId"})
    private UUID medicalId;

    @NotEmpty(message = "At least one prescription detail is required")
    @Valid
    @JsonAlias({"prescriptionDetails", "details"})
    private List<PrescriptionDetailRequest> prescriptionDetail;
}

