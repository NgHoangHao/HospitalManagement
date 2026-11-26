-- ============================================================================
-- Removes everything created by seed_doctor_demo.sql
-- ============================================================================
-- Safe to run more than once. Only touches lookups made by the demo seed, so it
-- must be run while/after the demo doctor's data has not become part of a real
-- production dataset.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
USE HospitalDB;
GO

DECLARE @doctorId UNIQUEIDENTIFIER;
SELECT @doctorId = user_id FROM dbo.users WHERE email = 'demo.doctor@hospital.com';

IF @doctorId IS NOT NULL
BEGIN
    DECLARE @patients TABLE (user_id UNIQUEIDENTIFIER);
    INSERT INTO @patients (user_id)
    SELECT user_id FROM dbo.users WHERE email LIKE 'demo.patient%@hospital.com';

    -- Clinical data first (FK order)
    DELETE FROM dbo.medical_record_services
    WHERE medical_id IN (SELECT record_id FROM dbo.medical_records WHERE doctor_id = @doctorId);

    DELETE FROM dbo.prescription_details
    WHERE prescription_id IN (
        SELECT p.prescription_id FROM dbo.prescriptions p
        JOIN dbo.medical_records m ON m.record_id = p.medical_id
        WHERE m.doctor_id = @doctorId);

    DELETE FROM dbo.prescriptions
    WHERE medical_id IN (SELECT record_id FROM dbo.medical_records WHERE doctor_id = @doctorId);

    DELETE FROM dbo.test_result_items
    WHERE test_result_id IN (
        SELECT t.test_result_id FROM dbo.test_results t
        JOIN dbo.medical_records m ON m.record_id = t.medical_id
        WHERE m.doctor_id = @doctorId);

    DELETE FROM dbo.test_results
    WHERE medical_id IN (SELECT record_id FROM dbo.medical_records WHERE doctor_id = @doctorId);

    DELETE FROM dbo.medical_record_history
    WHERE record_id IN (SELECT record_id FROM dbo.medical_records WHERE doctor_id = @doctorId);

    DELETE FROM dbo.invoice_details
    WHERE invoice_id IN (
        SELECT i.invoice_id FROM dbo.invoices i
        JOIN dbo.appointments a ON a.appointment_id = i.appointment_id
        WHERE a.doctor_id = @doctorId);

    DELETE FROM dbo.payments
    WHERE invoice_id IN (
        SELECT i.invoice_id FROM dbo.invoices i
        JOIN dbo.appointments a ON a.appointment_id = i.appointment_id
        WHERE a.doctor_id = @doctorId);

    DELETE FROM dbo.invoices
    WHERE appointment_id IN (SELECT appointment_id FROM dbo.appointments WHERE doctor_id = @doctorId);

    DELETE FROM dbo.medical_records WHERE doctor_id = @doctorId;
    DELETE FROM dbo.queues
    WHERE appointment_id IN (SELECT appointment_id FROM dbo.appointments WHERE doctor_id = @doctorId);

    DELETE FROM dbo.appointments WHERE doctor_id = @doctorId;

    DELETE FROM dbo.schedule_assignments WHERE doctor_id = @doctorId;

    DELETE FROM dbo.doctors WHERE user_id = @doctorId;
    DELETE FROM dbo.user_roles WHERE user_id = @doctorId;
    DELETE FROM dbo.users WHERE user_id = @doctorId;
END

-- Demo patients (only if no appointment / record references them anymore)
DELETE u
FROM dbo.users u
WHERE u.email LIKE 'demo.patient%@hospital.com'
  AND NOT EXISTS (SELECT 1 FROM dbo.appointments a WHERE a.patient_id = u.user_id)
  AND NOT EXISTS (SELECT 1 FROM dbo.medical_records m WHERE m.patient_id = u.user_id);

DELETE p
FROM dbo.patients p
WHERE p.user_id NOT IN (SELECT user_id FROM dbo.users);

DELETE ur
FROM dbo.user_roles ur
WHERE ur.user_id NOT IN (SELECT user_id FROM dbo.users);

SELECT 'demo users left' = COUNT(*) FROM dbo.users WHERE email LIKE 'demo.%';
GO
