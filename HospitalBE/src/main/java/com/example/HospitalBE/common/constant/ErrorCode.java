package com.example.HospitalBE.common.constant;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Internal Server Error"),

    //Role
    ROLE_NOT_FOUND (HttpStatus.NOT_FOUND, "Role not found"),
    ROLE_IS_EXISTED (HttpStatus.BAD_REQUEST, "Role is existed"),
    ROLE_IS_USED(HttpStatus.BAD_REQUEST, "Role is being used by users"),

    //Auth
    OTP_IS_WRONGOREXPIRED(HttpStatus.BAD_REQUEST, "OTP is wrong or expired"),
    PASSWORD_IS_WRONG(HttpStatus.BAD_REQUEST, "Password or email is wrong"),

    //user
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "User not found");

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
