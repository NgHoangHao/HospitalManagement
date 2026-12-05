package com.example.HospitalBE.common.constant;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Internal Server Error"),
    ROLE_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Role already exist"),
    DEPARTMENT_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Department already exist"),
    DEPARTMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Department not found"),
    DOCTOR_NOT_HAVE_DEPARTMENT(HttpStatus.BAD_REQUEST, "Doctor does not have department"),
    ROOM_NOT_FOUND(HttpStatus.NOT_FOUND, "Room not found"),
    ROOM_IS_NOT_ACTIVE(HttpStatus.BAD_REQUEST, "Room is not active"),
    ROOM_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Room already exist"),
    ROOM_NAME_OR_ROOM_NUMBER_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Room name or room number already exist"),
    ROOM_NOT_HAVE_OPACITY(HttpStatus.BAD_REQUEST, "Room does not have enough capacity"),
    SERVICE_NOT_FOUND(HttpStatus.NOT_FOUND, "Service not found"),
    SERVICE_INACTIVE(HttpStatus.BAD_REQUEST, "This service is no longer available"),
    ROOM_NOT_AVAILABLE(HttpStatus.BAD_REQUEST, "This room cannot be used for a service"),
    SERVICE_REQUEST_NOT_FOUND(HttpStatus.NOT_FOUND, "Service request not found"),
    SERVICE_REQUEST_INVALID_TRANSITION(HttpStatus.BAD_REQUEST, "Invalid service request status change"),
    SERVICE_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Service already exist"),
    SHIFT_NOT_FOUND(HttpStatus.NOT_FOUND, "Shift not found"),
    SHIFT_IN_USE(HttpStatus.BAD_REQUEST, "This shift is used by a schedule assignment and cannot be deleted"),
    SHIFT_IS_NOT_ACTIVE(HttpStatus.BAD_REQUEST, "Shift is not active"),
    SHIFT_ACTIVE_NOT_FOUND(HttpStatus.NOT_FOUND, "Shift active not found"),
    SHIFT_CODE_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Shift code already exist"),
    SHIFT_NAME_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Shift name already exist"),
    INVALID_SHIFT_TIME(HttpStatus.BAD_REQUEST, "Invalid shift time"),
    INVALID_SHIFT_DURATION(HttpStatus.BAD_REQUEST, "Invalid shift duration"),
    SCHEDULE_GENERATION_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Schedule generation already exist"),
    SCHEDULE_GENERATION_NOT_FOUND(HttpStatus.NOT_FOUND, "Schedule generation not found"),
    SCHEDULE_GENERATION_NOT_GENERATED_TYPE(HttpStatus.BAD_REQUEST, "Schedule generation not generated type"),
    SCHEDULE_DOCTOR_NOT_FOUND(HttpStatus.NOT_FOUND, "Schedule doctor not found"),
    SCHEDULE_NOT_FOUND(HttpStatus.NOT_FOUND, "Schedule not found"),
    DOCTOR_ALREADY_HAVE_SCHEDULE(HttpStatus.BAD_REQUEST, "Doctor already have schedule in this time and shift. Please choose another time and shift"),
    ROOM_ALREADY_HAVE_ASSIGNED_SCHEDULE_THIS_TIME(HttpStatus.BAD_REQUEST, "Room already have assigned schedule in this time. Please choose another time"),
    SCHEDULE_CANNOT_CREATE_ON_SUNDAY(HttpStatus.BAD_REQUEST, "Schedule cannot be created on Sunday"),
    DOCTOR_DONT_HAVE_AUTHORIZED_FOR_THIS_ROOM(HttpStatus.BAD_REQUEST, "Doctors are not allowed to have schedule this room."),
    CANNOT_CANCEL_SCHEDULE(HttpStatus.BAD_REQUEST, "Schedule cannot be cancelled because it has been published"),
    APPOINTMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Appointment not found"),
    APPOINTMENT_NOT_COMPLETED(HttpStatus.BAD_REQUEST, "Only a completed visit can be closed"),
    APPOINTMENT_ALREADY_CLOSED(HttpStatus.BAD_REQUEST, "This visit is already closed"),
    DOCTOR_ACTIVE_NOT_FOUND(HttpStatus.NOT_FOUND, "Doctor active not found"),
    SLOT_NOT_FOUND(HttpStatus.NOT_FOUND, "Slot not found"),
    SLOT_ALREADY_LOCKED(HttpStatus.CONFLICT, "Slot is currently locked by another user"),
    SLOT_ALREADY_BOOKED(HttpStatus.CONFLICT, "Slot is already booked"),
    SLOT_NOT_AVAILABLE(HttpStatus.BAD_REQUEST, "Slot is not available"),
    SLOT_PAYMENT_TIMEOUT(HttpStatus.BAD_REQUEST, "Slot payment timed out"),
    INVOICE_NOT_FOUND(HttpStatus.NOT_FOUND, "Invoice not found"),
    INVOICE_NOT_EDITABLE(HttpStatus.BAD_REQUEST, "Invoice can only be changed while it is PENDING"),
    INVOICE_ALREADY_PAID(HttpStatus.BAD_REQUEST, "Invoice is already paid"),
    INVOICE_ALREADY_CANCELLED(HttpStatus.BAD_REQUEST, "Invoice is already cancelled"),
    INVOICE_PAYMENT_EXCEEDS_TOTAL(HttpStatus.BAD_REQUEST, "Payment amount exceeds the remaining balance"),
    INVOICE_PAYMENT_AMOUNT_INVALID(HttpStatus.BAD_REQUEST, "Payment amount must be greater than zero"),
    INVOICE_HAS_PAYMENTS(HttpStatus.BAD_REQUEST, "Invoice already has recorded payments"),
    INVOICE_PAYMENT_METHOD_INVALID(HttpStatus.BAD_REQUEST, "Payment method must be CASH or BANK_TRANSFER"),
    INVOICE_NOT_AWAITING_CASH(HttpStatus.BAD_REQUEST, "Invoice is not awaiting a cash payment"),
    INVOICE_PAYMENT_METHOD_NOT_CASH(HttpStatus.BAD_REQUEST,
            "Cashier can only confirm a cash payment for this invoice"),

    //Role
    ROLE_NOT_FOUND (HttpStatus.NOT_FOUND, "Role not found"),
    ROLE_IS_EXISTED (HttpStatus.BAD_REQUEST, "Role is existed"),
    ROLE_IS_USED(HttpStatus.BAD_REQUEST, "Role is being used by users"),

    //Auth
    OTP_IS_WRONGOREXPIRED(HttpStatus.BAD_REQUEST, "OTP is wrong or expired"),
    PASSWORD_IS_WRONG(HttpStatus.BAD_REQUEST, "Password or email is wrong"),
    PASSWORD_NOT_MATCH(HttpStatus.BAD_REQUEST, "Passwords do not match"),
    TOKEN_INVALID(HttpStatus.BAD_REQUEST, "Token is invalid or expired"),
    REFRESH_TOKEN_INVALID(HttpStatus.UNAUTHORIZED, "Refresh token is invalid or expired"),
    FIREBASE_TOKEN_INVALID(HttpStatus.UNAUTHORIZED, "Firebase ID token is invalid or expired"),
    GOOGLE_EMAIL_NOT_VERIFIED(HttpStatus.BAD_REQUEST, "Google account email is not verified"),

    //user
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "User not found"),
    DOCTOR_NOT_FOUND(HttpStatus.NOT_FOUND, "Doctor not found"),
    LICENSE_NUMBER_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "License number already exist"),
    USER_IS_INACTIVE(HttpStatus.BAD_REQUEST, "User account is inactive"),
    USER_IS_NOT_FORGOT(HttpStatus.BAD_REQUEST, "User have to input OTP before"),
    DEPARTMENT_MANAGER_HAS_NO_DEPARTMENT(HttpStatus.FORBIDDEN, "Department manager is not assigned to any department"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "Access Denied"),
    EMAIL_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "User email is existed"),
    PHONE_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Phone number already exists"),
    CITIZEN_ID_ALREADY_EXISTED(HttpStatus.BAD_REQUEST, "Citizen ID already exists"),

    // Import
    AVATAR_LOAD_FAILED(HttpStatus.BAD_REQUEST, "Failed to load avatar"),
    INVALID_IMPORT_FILE(HttpStatus.BAD_REQUEST, "Invalid import file"),
    IMPORT_CASHIER_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to import cashiers"),
    IMPORT_DEPARTMENT_MANAGER_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to import department managers"),

    // QR Code
    QR_CODE_GENERATION_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to generate QR code"),

    // General / Filter
    INVALID_STATUS(HttpStatus.BAD_REQUEST, "Invalid status"),

    // Medical record
    MEDICAL_RECORD_NOT_FOUND(HttpStatus.NOT_FOUND, "Medical record not found"),
    MEDICAL_RECORD_ALREADY_EXISTS(HttpStatus.BAD_REQUEST, "A medical record already exists for this appointment"),
    MEDICAL_RECORD_NOT_EDITABLE(HttpStatus.BAD_REQUEST, "Medical record can only be updated while in DRAFT status"),
    MEDICAL_RECORD_ALREADY_CONFIRMED(HttpStatus.BAD_REQUEST, "Medical record is already confirmed"),
    MEDICAL_RECORD_ALREADY_CANCELLED(HttpStatus.BAD_REQUEST, "Medical record is already cancelled"),
    MEDICAL_RECORD_SERVICES_NOT_COMPLETED(HttpStatus.BAD_REQUEST, "All ordered services must be confirmed completed or cancelled before signing the medical record"),
    MEDICAL_RECORD_DOCTOR_REQUIRED(HttpStatus.BAD_REQUEST, "Doctor is required when no appointment is provided"),
    MEDICAL_RECORD_PATIENT_REQUIRED(HttpStatus.BAD_REQUEST, "Patient is required when no appointment is provided"),
    MEDICAL_RECORD_DOCTOR_MISMATCH(HttpStatus.FORBIDDEN, "Doctor can only create medical records assigned to themselves"),
    INVALID_RECORD_STATUS(HttpStatus.BAD_REQUEST, "Invalid medical record status"),
    RECORD_ACCESS_DENIED(HttpStatus.FORBIDDEN, "You are not allowed to access this medical record"),
    CANCEL_REASON_REQUIRED(HttpStatus.BAD_REQUEST, "Cancel reason is required"),

    // Test result
    TEST_RESULT_NOT_FOUND(HttpStatus.NOT_FOUND, "Test result not found"),
    TEST_RESULT_NOT_EDITABLE(HttpStatus.BAD_REQUEST, "Test result can only be updated while in DRAFT or COMPLETED status"),
    TEST_RESULT_ALREADY_VERIFIED(HttpStatus.BAD_REQUEST, "Test result is already verified"),
    TEST_RESULT_ALREADY_CANCELLED(HttpStatus.BAD_REQUEST, "Test result is already cancelled"),
    TEST_RESULT_ITEM_REQUIRED(HttpStatus.BAD_REQUEST, "At least one test result item is required"),
    INVALID_TEST_STATUS(HttpStatus.BAD_REQUEST, "Invalid test result status"),
    PATIENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Patient not found"),

    // Prescription
    PRESCRIPTION_NOT_FOUND(HttpStatus.NOT_FOUND, "Prescription not found"),
    PRESCRIPTION_ALREADY_EXISTS(HttpStatus.BAD_REQUEST, "A prescription already exists for this medical record"),
    PRESCRIPTION_DETAIL_REQUIRED(HttpStatus.BAD_REQUEST, "At least one prescription detail is required"),

    // Chat
    CHAT_CONVERSATION_NOT_FOUND(HttpStatus.NOT_FOUND, "Chat conversation not found"),
    CHAT_ACCESS_DENIED(HttpStatus.FORBIDDEN, "You are not a participant of this conversation"),
    CHAT_DOCTOR_NOT_ELIGIBLE(HttpStatus.BAD_REQUEST, "You can only start a chat with a doctor who has an appointment with you"),
    CHAT_MESSAGE_EMPTY(HttpStatus.BAD_REQUEST, "Chat message content cannot be empty");


    private final HttpStatus status;
    private final String message;

    ErrorCode(HttpStatus status, String message) {
        this.status = status;
        this.message = message;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }
}
