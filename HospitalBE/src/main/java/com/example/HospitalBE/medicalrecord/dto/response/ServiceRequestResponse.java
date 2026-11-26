package com.example.HospitalBE.medicalrecord.dto.response;

import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/** One service request as seen by the doctor, the service staff and the cashier. */
@Data
@JsonAutoDetect(fieldVisibility = JsonAutoDetect.Visibility.ANY)
public class ServiceRequestResponse {
    private UUID recordServiceId;
    private UUID medicalRecordId;
    private String recordCode;

    private UUID patientId;
    private String patientName;
    private String patientPhone;
    private String patientDateOfBirth;
    private String patientGender;

    private UUID appointmentId;

    private UUID serviceId;
    private String serviceName;
    private String serviceDescription;
    private UUID departmentId;
    private String departmentName;
    private BigDecimal price;

    private String clinicalReason;
    private String instructions;
    private int quantity;
    /** Price snapshot taken when the doctor ordered the service. */
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;

    private ServiceRequestStatus status;

    private UUID roomId;
    private String roomName;
    private String roomNumber;
    private String roomFloor;
    private LocalDateTime assignedAt;

    private UUID performedBy;
    private String performedByName;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private String completionNotes;

    private UUID testResultId;

    private String cancelReason;
    private String holdReason;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /** True once the service was actually performed, which is the billing condition. */
    private boolean billable;

    /** Minutes the patient has been waiting since the doctor ordered it. */
    private Long waitingMinutes;
}
