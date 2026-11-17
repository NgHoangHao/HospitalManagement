package com.example.HospitalBE.doctor.enums;

/**
 * Availability a doctor broadcasts to the rest of the hospital.
 * Stored on the doctor row so it survives restarts and is shared by every device.
 */
public enum DoctorStatus {
    AVAILABLE,
    BUSY,
    OFFLINE
}
