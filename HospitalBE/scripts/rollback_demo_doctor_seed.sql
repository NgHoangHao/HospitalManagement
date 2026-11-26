-- ============================================================================
-- Non-Destructive Rollback for seed_doctor_demo.sql ([DEMO-QUEUE] tickets)
-- ============================================================================
-- Removes only the appointments tagged with '[DEMO-QUEUE]' (plus any child
-- clinical/billing records created during testing of those appointments).
-- Preserves V11 seeded accounts, departments, rooms, shifts, and historical data.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
USE HospitalDB;
GO

DECLARE @demoAppts TABLE (appointment_id UNIQUEIDENTIFIER PRIMARY KEY);
INSERT INTO @demoAppts (appointment_id)
SELECT appointment_id
FROM dbo.appointments
WHERE reason LIKE N'[[]DEMO-QUEUE]%';

IF EXISTS (SELECT 1 FROM @demoAppts)
BEGIN
    DECLARE @demoRecords TABLE (record_id UNIQUEIDENTIFIER PRIMARY KEY);
    INSERT INTO @demoRecords (record_id)
    SELECT record_id
    FROM dbo.medical_records
    WHERE appointment_id IN (SELECT appointment_id FROM @demoAppts);

    DECLARE @demoInvoices TABLE (invoice_id UNIQUEIDENTIFIER PRIMARY KEY);
    INSERT INTO @demoInvoices (invoice_id)
    SELECT invoice_id
    FROM dbo.invoices
    WHERE appointment_id IN (SELECT appointment_id FROM @demoAppts);

    -- 1. Clinical child rows tied to demo queue appointments
    DELETE FROM dbo.medical_record_services
    WHERE record_id IN (SELECT record_id FROM @demoRecords);

    DELETE FROM dbo.test_result_history
    WHERE test_result_id IN (
        SELECT test_result_id FROM dbo.test_results
        WHERE record_id IN (SELECT record_id FROM @demoRecords)
    );

    DELETE FROM dbo.test_result_items
    WHERE test_result_id IN (
        SELECT test_result_id FROM dbo.test_results
        WHERE record_id IN (SELECT record_id FROM @demoRecords)
    );

    DELETE FROM dbo.test_results
    WHERE record_id IN (SELECT record_id FROM @demoRecords);

    DELETE FROM dbo.prescription_details
    WHERE prescription_id IN (
        SELECT prescription_id FROM dbo.prescriptions
        WHERE record_id IN (SELECT record_id FROM @demoRecords)
    );

    DELETE FROM dbo.prescriptions
    WHERE record_id IN (SELECT record_id FROM @demoRecords);

    DELETE FROM dbo.medical_record_history
    WHERE record_id IN (SELECT record_id FROM @demoRecords);

    DELETE FROM dbo.medical_records
    WHERE record_id IN (SELECT record_id FROM @demoRecords);

    -- 2. Billing child rows tied to demo queue appointments
    DELETE FROM dbo.payments
    WHERE invoice_id IN (SELECT invoice_id FROM @demoInvoices);

    DELETE FROM dbo.invoice_details
    WHERE invoice_id IN (SELECT invoice_id FROM @demoInvoices);

    DELETE FROM dbo.invoices
    WHERE invoice_id IN (SELECT invoice_id FROM @demoInvoices);

    -- 3. Remove the [DEMO-QUEUE] appointments themselves
    DELETE FROM dbo.appointments
    WHERE appointment_id IN (SELECT appointment_id FROM @demoAppts);
END;

SELECT 'demo_tickets_remaining' = (SELECT COUNT(*) FROM dbo.appointments WHERE reason LIKE N'[[]DEMO-QUEUE]%'),
       'v11_users_intact'       = (SELECT COUNT(*) FROM dbo.users WHERE email LIKE '%@hospital.com');
GO
