-- ============================================================================
-- V5: patient closure of a visit
-- ============================================================================
-- After the doctor signs a visit the appointment becomes COMPLETED. The patient
-- (or the cashier on their behalf) then closes it, which is the final state and
-- the point where the payment method may be chosen.
--
--   BOOKED -> COMPLETED (doctor)  -> CLOSED (patient or cashier)
--
-- Additive and idempotent.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Audit columns ------------------------------------------------------------
IF COL_LENGTH('dbo.appointments', 'patient_confirmed_at') IS NULL
BEGIN
    ALTER TABLE dbo.appointments ADD patient_confirmed_at DATETIME2 NULL;
END;
GO

IF COL_LENGTH('dbo.appointments', 'confirmed_by') IS NULL
BEGIN
    ALTER TABLE dbo.appointments ADD confirmed_by UNIQUEIDENTIFIER NULL;
END;
GO

-- 2. Allow the CLOSED status --------------------------------------------------
DECLARE @dropSql NVARCHAR(MAX) = N'';
SELECT @dropSql = @dropSql
    + N'ALTER TABLE dbo.appointments DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';' + NCHAR(10)
FROM sys.check_constraints cc
JOIN sys.columns c
    ON c.object_id = cc.parent_object_id
   AND c.column_id = cc.parent_column_id
WHERE cc.parent_object_id = OBJECT_ID('dbo.appointments')
  AND c.name = 'status';

IF @dropSql <> N''
BEGIN
    EXEC sp_executesql @dropSql;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.appointments')
      AND name = 'CK_appointments_status'
)
BEGIN
    ALTER TABLE dbo.appointments WITH CHECK
        ADD CONSTRAINT CK_appointments_status CHECK (
            [status] IN ('AVAILABLE', 'LOCKED', 'BOOKED', 'COMPLETED', 'CLOSED')
        );
END;
GO

-- Verification (read-only)
-- SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.appointments')
--  AND name IN ('patient_confirmed_at', 'confirmed_by');
-- SELECT definition FROM sys.check_constraints WHERE name = 'CK_appointments_status';
