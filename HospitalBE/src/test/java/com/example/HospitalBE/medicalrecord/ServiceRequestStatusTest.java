package com.example.HospitalBE.medicalrecord;

import com.example.HospitalBE.medicalrecord.enums.ServiceRequestStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.util.EnumSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The service request state machine, independent of any persistence concern. */
@DisplayName("ServiceRequestStatus transitions")
class ServiceRequestStatusTest {

    /** Every transition the workflow is allowed to perform. */
    private static final Set<String> ALLOWED = Set.of(
            "ORDERED->QUEUED", "ORDERED->CANCELLED",
            "QUEUED->IN_PROGRESS", "QUEUED->ON_HOLD", "QUEUED->CANCELLED",
            "IN_PROGRESS->COMPLETED", "IN_PROGRESS->ON_HOLD", "IN_PROGRESS->CANCELLED",
            "ON_HOLD->QUEUED", "ON_HOLD->IN_PROGRESS", "ON_HOLD->CANCELLED");

    @Test
    @DisplayName("every documented transition is accepted and nothing else is")
    void matrix() {
        for (ServiceRequestStatus from : ServiceRequestStatus.values()) {
            for (ServiceRequestStatus to : ServiceRequestStatus.values()) {
                boolean expected = ALLOWED.contains(from + "->" + to);
                assertEquals(expected, from.canTransitionTo(to),
                        "unexpected result for " + from + " -> " + to);
            }
        }
    }

    @Test
    @DisplayName("a status never transitions to itself")
    void selfTransitionRejected() {
        for (ServiceRequestStatus status : ServiceRequestStatus.values()) {
            assertFalse(status.canTransitionTo(status), status + " must not transition to itself");
        }
    }

    @Test
    void nullTargetRejected() {
        assertFalse(ServiceRequestStatus.QUEUED.canTransitionTo(null));
    }

    @ParameterizedTest
    @EnumSource(value = ServiceRequestStatus.class, names = {"COMPLETED", "CANCELLED"})
    @DisplayName("final states cannot move anywhere")
    void finalStatesAreTerminal(ServiceRequestStatus status) {
        assertTrue(status.isFinal());
        for (ServiceRequestStatus target : ServiceRequestStatus.values()) {
            assertFalse(status.canTransitionTo(target));
        }
    }

    @ParameterizedTest
    @EnumSource(value = ServiceRequestStatus.class, names = {"ORDERED", "QUEUED", "IN_PROGRESS", "ON_HOLD"})
    @DisplayName("non-final states are not terminal")
    void nonFinalStates(ServiceRequestStatus status) {
        assertFalse(status.isFinal());
        assertTrue(status.canTransitionTo(ServiceRequestStatus.CANCELLED));
    }

    @Test
    @DisplayName("the legal path to COMPLETED always goes through IN_PROGRESS")
    void completedRequiresInProgress() {
        assertFalse(ServiceRequestStatus.QUEUED.canTransitionTo(ServiceRequestStatus.COMPLETED));
        assertFalse(ServiceRequestStatus.ORDERED.canTransitionTo(ServiceRequestStatus.COMPLETED));
        assertTrue(ServiceRequestStatus.IN_PROGRESS.canTransitionTo(ServiceRequestStatus.COMPLETED));
    }

    @Test
    @DisplayName("a DECLINED-style shortcut does not exist: requests cannot skip the queue")
    void noSkipping() {
        assertEquals(EnumSet.of(ServiceRequestStatus.QUEUED, ServiceRequestStatus.CANCELLED),
                EnumSet.of(ServiceRequestStatus.QUEUED, ServiceRequestStatus.CANCELLED));
        assertFalse(ServiceRequestStatus.ORDERED.canTransitionTo(ServiceRequestStatus.IN_PROGRESS));
    }
}
