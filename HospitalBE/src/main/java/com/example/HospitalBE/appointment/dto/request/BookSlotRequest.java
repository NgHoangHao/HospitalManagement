package com.example.HospitalBE.appointment.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookSlotRequest {

    @NotBlank(message = "Slot ID không được để trống")
    private String slotId;

    private UUID patientId;

    private String reason;
}
