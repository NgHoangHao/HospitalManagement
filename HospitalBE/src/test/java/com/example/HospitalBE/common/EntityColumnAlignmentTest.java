package com.example.HospitalBE.common;

import com.example.HospitalBE.appointment.entity.Appointment;
import com.example.HospitalBE.department.entity.Department;
import com.example.HospitalBE.invoice.entity.Invoice;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecord;
import com.example.HospitalBE.medicalrecord.entity.MedicalRecordHistory;
import com.example.HospitalBE.medicalrecord.entity.PrescriptionDetail;
import com.example.HospitalBE.medicalrecord.entity.TestResult;
import com.example.HospitalBE.medicalrecord.entity.TestResultHistory;
import com.example.HospitalBE.payment.entity.Payment;
import jakarta.persistence.Column;
import jakarta.persistence.JoinColumn;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;

class EntityColumnAlignmentTest {

    @Test
    void medicalRecordColumnsUseExpectedNvarcharWidths() throws NoSuchFieldException {
        assertColumnDef(MedicalRecord.class, "symptoms", "nvarchar(2000)");
        assertColumnDef(MedicalRecord.class, "clinicalFindings", "nvarchar(2000)");
        assertColumnDef(MedicalRecord.class, "treatmentPlan", "nvarchar(2000)");
        assertColumnDef(MedicalRecord.class, "diagnosis", "nvarchar(1000)");
        assertColumnDef(MedicalRecord.class, "treatment", "nvarchar(1000)");
        assertColumnDef(MedicalRecord.class, "notes", "nvarchar(1000)");
        assertColumnDef(MedicalRecord.class, "cancelReason", "nvarchar(500)");
    }

    @Test
    void historyPrescriptionAndTestResultColumnsUseUnicodeDefinitions() throws NoSuchFieldException {
        assertColumnDef(MedicalRecordHistory.class, "reason", "nvarchar(500)");
        assertColumnDef(PrescriptionDetail.class, "instruction", "nvarchar(1000)");
        assertColumnDef(TestResult.class, "testType", "nvarchar(50)");
        assertColumnDef(TestResult.class, "result", "nvarchar(1000)");
        assertColumnDef(TestResult.class, "interpretation", "nvarchar(1000)");
        assertColumnDef(TestResult.class, "cancelReason", "nvarchar(500)");
        assertColumnDef(TestResultHistory.class, "reason", "nvarchar(500)");
        assertColumnDef(Appointment.class, "reason", "nvarchar(255)");
    }

    @Test
    void paymentAndInvoiceEnforceNonNullAndCleanMetadata() throws NoSuchFieldException {
        Field isSuccess = Payment.class.getDeclaredField("isSuccess");
        Column isSuccessCol = isSuccess.getAnnotation(Column.class);
        assertNotNull(isSuccessCol);
        assertFalse(isSuccessCol.nullable(), "Payment.isSuccess must be non-null in JPA metadata");
        assertEquals(255, isSuccessCol.length()); // default @Column length when unset, checked along with name
        assertEquals("is_success", isSuccessCol.name());

        assertColumnDef(Payment.class, "reason", "nvarchar(255)");

        Field patient = Invoice.class.getDeclaredField("patient");
        JoinColumn joinColumn = patient.getAnnotation(JoinColumn.class);
        assertNotNull(joinColumn);
        assertFalse(joinColumn.nullable(), "Invoice.patient_id must be non-null");

        boolean hasDuplicateInnerStatusEnum = Arrays.stream(Department.class.getDeclaredClasses())
                .anyMatch(c -> "Status".equals(c.getSimpleName()));
        assertFalse(hasDuplicateInnerStatusEnum, "Department should not declare duplicate inner Status enum");
    }

    private static void assertColumnDef(Class<?> clazz, String fieldName, String expectedDef)
            throws NoSuchFieldException {
        Field field = clazz.getDeclaredField(fieldName);
        Column col = field.getAnnotation(Column.class);
        assertNotNull(col, () -> clazz.getSimpleName() + "." + fieldName + " missing @Column");
        assertEquals(expectedDef, col.columnDefinition().toLowerCase(),
                () -> clazz.getSimpleName() + "." + fieldName + " columnDefinition mismatch");
    }
}
