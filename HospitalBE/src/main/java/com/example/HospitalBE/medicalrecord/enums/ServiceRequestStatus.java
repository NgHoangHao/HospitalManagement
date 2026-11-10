package com.example.HospitalBE.medicalrecord.enums;

/**
 * Lifecycle of one service the doctor ordered during a visit.
 *
 * <pre>
 *   ORDERED -> QUEUED -> IN_PROGRESS -> COMPLETED
 *                  ^         |
 *                  |         v
 *                  +---- ON_HOLD
 *   any non-final state -> CANCELLED
 * </pre>
 *
 * COMPLETED and CANCELLED are final: there is no administrative reopen flow.
 */
public enum ServiceRequestStatus {
    ORDERED,
    QUEUED,
    IN_PROGRESS,
    COMPLETED,
    ON_HOLD,
    CANCELLED;

    public boolean isFinal() {
        return this == COMPLETED || this == CANCELLED;
    }

    /** Can the request move from {@code this} to {@code target}? */
    public boolean canTransitionTo(ServiceRequestStatus target) {
        if (target == null || target == this) {
            return false;
        }
        return switch (this) {
            case ORDERED -> target == QUEUED || target == CANCELLED;
            case QUEUED -> target == IN_PROGRESS || target == ON_HOLD || target == CANCELLED;
            case IN_PROGRESS -> target == COMPLETED || target == ON_HOLD || target == CANCELLED;
            case ON_HOLD -> target == QUEUED || target == IN_PROGRESS || target == CANCELLED;
            case COMPLETED, CANCELLED -> false;
        };
    }
}
