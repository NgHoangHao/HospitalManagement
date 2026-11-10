package com.example.HospitalBE.medicalrecord.dto.request;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

/** Assigns an unassigned service request to a room. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class AssignServiceRoomRequest {

    @NotNull(message = "Room id is required")
    private UUID roomId;
}
