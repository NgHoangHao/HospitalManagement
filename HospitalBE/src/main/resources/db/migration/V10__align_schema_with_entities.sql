-- ============================================================================
-- V10: Align Legacy SQL Server Schema & Constraints with Current JPA Entities
-- ============================================================================
-- Fixes drift left behind by Hibernate ddl-auto=update on databases upgraded
-- from earlier versions:
--   1. Aligns test_results.status CHECK with TestStatus (adds VERIFIED, CANCELLED).
--   2. Aligns schedule_generations.status CHECK with GenerationStatus (adds CANCELLED).
--   3. Aligns payments.payment_method CHECK with PaymentMethod (CASH, BANK_TRANSFER).
--   4. Replaces non-filtered UNIQUE constraint on medical_records(appointment_id)
--      with a filtered unique index so multiple walk-in records (NULL) are allowed.
--   5. Enforces payments.is_success BIT NOT NULL DEFAULT 0 to match primitive boolean.
--   6. Upgrades legacy ASCII VARCHAR text columns to Unicode NVARCHAR matching
--      current JPA @Column definitions so Vietnamese text is stored without loss.
--
-- Additive and idempotent. Safe on both brand-new (V0_1) and upgraded V9 DBs.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Align test_results.status CHECK constraint ------------------------------
DECLARE @dropTestStatusCk NVARCHAR(MAX) = N'';
SELECT @dropTestStatusCk = @dropTestStatusCk
    + N'ALTER TABLE dbo.test_results DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';' + NCHAR(10)
FROM sys.check_constraints cc
JOIN sys.columns c
    ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
WHERE cc.parent_object_id = OBJECT_ID('dbo.test_results')
  AND c.name = 'status';

IF @dropTestStatusCk <> N''
    EXEC sp_executesql @dropTestStatusCk;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.test_results')
      AND name = 'CK_test_results_status'
)
BEGIN
    ALTER TABLE dbo.test_results WITH CHECK
        ADD CONSTRAINT CK_test_results_status CHECK (
            [status] IN ('DRAFT', 'COMPLETED', 'VERIFIED', 'CANCELLED')
        );
END;
GO

-- 2. Align schedule_generations.status CHECK constraint ----------------------
DECLARE @dropGenStatusCk NVARCHAR(MAX) = N'';
SELECT @dropGenStatusCk = @dropGenStatusCk
    + N'ALTER TABLE dbo.schedule_generations DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';' + NCHAR(10)
FROM sys.check_constraints cc
JOIN sys.columns c
    ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
WHERE cc.parent_object_id = OBJECT_ID('dbo.schedule_generations')
  AND c.name = 'status';

IF @dropGenStatusCk <> N''
    EXEC sp_executesql @dropGenStatusCk;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.schedule_generations')
      AND name = 'CK_schedule_generations_status'
)
BEGIN
    ALTER TABLE dbo.schedule_generations WITH CHECK
        ADD CONSTRAINT CK_schedule_generations_status CHECK (
            [status] IN ('CREATED', 'RUNNING', 'GENERATED', 'VALIDATED', 'FAILED', 'PUBLISHED', 'CANCELLED')
        );
END;
GO

-- 3. Align payments.payment_method CHECK constraint --------------------------
UPDATE dbo.payments
SET payment_method = 'BANK_TRANSFER'
WHERE payment_method = 'CREDIT_CARD';
GO

DECLARE @dropPayMethodCk NVARCHAR(MAX) = N'';
SELECT @dropPayMethodCk = @dropPayMethodCk
    + N'ALTER TABLE dbo.payments DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';' + NCHAR(10)
FROM sys.check_constraints cc
JOIN sys.columns c
    ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
WHERE cc.parent_object_id = OBJECT_ID('dbo.payments')
  AND c.name = 'payment_method';

IF @dropPayMethodCk <> N''
    EXEC sp_executesql @dropPayMethodCk;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.payments')
      AND name = 'CK_payments_payment_method'
)
BEGIN
    ALTER TABLE dbo.payments WITH CHECK
        ADD CONSTRAINT CK_payments_payment_method CHECK (
            [payment_method] IS NULL OR [payment_method] IN ('CASH', 'BANK_TRANSFER')
        );
END;
GO

-- 4. Replace non-filtered UNIQUE constraint on medical_records(appointment_id)
DECLARE @dropApptUq NVARCHAR(MAX) = N'';
SELECT @dropApptUq = @dropApptUq
    + N'ALTER TABLE dbo.medical_records DROP '
    + CASE WHEN i.is_unique_constraint = 1 THEN N'CONSTRAINT ' ELSE N'INDEX ' END
    + QUOTENAME(i.name) + N';' + NCHAR(10)
FROM sys.indexes i
JOIN sys.index_columns ic
    ON ic.object_id = i.object_id AND ic.index_id = i.index_id
JOIN sys.columns c
    ON c.object_id = ic.object_id AND c.column_id = ic.column_id
WHERE i.object_id = OBJECT_ID('dbo.medical_records')
  AND i.is_unique = 1
  AND i.is_primary_key = 0
  AND i.has_filter = 0
  AND c.name = 'appointment_id'
  AND (SELECT COUNT(*) FROM sys.index_columns ic2
       WHERE ic2.object_id = i.object_id AND ic2.index_id = i.index_id) = 1;

IF @dropApptUq <> N''
    EXEC sp_executesql @dropApptUq;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes i
    JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
    JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
    WHERE i.object_id = OBJECT_ID('dbo.medical_records')
      AND i.is_unique = 1
      AND i.has_filter = 1
      AND c.name = 'appointment_id'
)
BEGIN
    CREATE UNIQUE INDEX UX_medical_records_appointment_id
        ON dbo.medical_records (appointment_id)
        WHERE appointment_id IS NOT NULL;
END;
GO

-- 5. Enforce payments.is_success BIT NOT NULL DEFAULT 0 ----------------------
UPDATE dbo.payments SET is_success = 0 WHERE is_success IS NULL;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.default_constraints dc
    JOIN sys.columns c ON c.object_id = dc.parent_object_id AND c.column_id = dc.parent_column_id
    WHERE dc.parent_object_id = OBJECT_ID('dbo.payments')
      AND c.name = 'is_success'
)
BEGIN
    ALTER TABLE dbo.payments
        ADD CONSTRAINT DF_payments_is_success DEFAULT 0 FOR is_success;
END;
GO

IF EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('dbo.payments')
      AND name = 'is_success'
      AND is_nullable = 1
)
BEGIN
    ALTER TABLE dbo.payments ALTER COLUMN is_success BIT NOT NULL;
END;
GO

-- 6. Upgrade legacy VARCHAR columns to Unicode NVARCHAR matching JPA Entities -
ALTER TABLE dbo.roles                  ALTER COLUMN description       NVARCHAR(255)  NULL;
ALTER TABLE dbo.departments            ALTER COLUMN department_name   NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.departments            ALTER COLUMN description       NVARCHAR(255)  NULL;
ALTER TABLE dbo.doctors                ALTER COLUMN specialty         NVARCHAR(255)  NULL;
ALTER TABLE dbo.rooms                  ALTER COLUMN room_name         NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.rooms                  ALTER COLUMN floor             NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.services               ALTER COLUMN service_name      NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.services               ALTER COLUMN description       NVARCHAR(255)  NULL;
ALTER TABLE dbo.shifts                 ALTER COLUMN shift_name        NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.appointments           ALTER COLUMN reason            NVARCHAR(255)  NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN symptoms          NVARCHAR(2000) NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN clinical_findings NVARCHAR(2000) NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN diagnosis         NVARCHAR(1000) NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN treatment         NVARCHAR(1000) NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN treatment_plan    NVARCHAR(2000) NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN notes             NVARCHAR(1000) NULL;
ALTER TABLE dbo.medical_records        ALTER COLUMN cancel_reason     NVARCHAR(500)  NULL;
ALTER TABLE dbo.medical_record_history ALTER COLUMN reason            NVARCHAR(500)  NULL;
ALTER TABLE dbo.prescription_details   ALTER COLUMN instruction       NVARCHAR(1000) NULL;
ALTER TABLE dbo.test_results           ALTER COLUMN test_type         NVARCHAR(50)   NULL;
ALTER TABLE dbo.test_results           ALTER COLUMN test_name         NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.test_results           ALTER COLUMN result            NVARCHAR(1000) NULL;
ALTER TABLE dbo.test_results           ALTER COLUMN interpretation    NVARCHAR(1000) NULL;
ALTER TABLE dbo.test_results           ALTER COLUMN cancel_reason     NVARCHAR(500)  NULL;
ALTER TABLE dbo.test_result_items      ALTER COLUMN name              NVARCHAR(255)  NOT NULL;
ALTER TABLE dbo.test_result_history    ALTER COLUMN reason            NVARCHAR(500)  NULL;
ALTER TABLE dbo.payments               ALTER COLUMN reason            NVARCHAR(255)  NULL;
GO
