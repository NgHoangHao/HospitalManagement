-- ============================================================================
-- Manual migration: Medical Record & Test Result CRUD
-- ============================================================================
-- Hibernate works with ddl-auto=update, which cannot drop a UNIQUE index nor
-- relax an existing NOT NULL column. Run this script manually against each
-- environment (dev/test/prod) once, before using the new endpoints that:
--   * create a medical record without an appointment
--   * attach more than one test result to a medical record
--
-- Reviewed but NOT executed by the code generator. Back up the database first.
-- The script is idempotent and only relaxes constraints; it never drops data.
-- Run it with sqlcmd; QUOTED_IDENTIFIER is required for the filtered index below.
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO
-- ============================================================================

-- 1. Allow medical records without an appointment (walk-in visits).
IF EXISTS (
    SELECT 1
    FROM sys.columns c
    WHERE c.object_id = OBJECT_ID('dbo.medical_records')
      AND c.name = 'appointment_id'
      AND c.is_nullable = 0
)
BEGIN
    -- Keep the uniqueness of appointment_id: one appointment <-> one record.
    ALTER TABLE dbo.medical_records ALTER COLUMN appointment_id UNIQUEIDENTIFIER NULL;
END;
GO

-- 2. Allow several test results per medical record.
IF EXISTS (
    SELECT 1
    FROM sys.indexes i
    WHERE i.object_id = OBJECT_ID('dbo.test_results')
      AND i.name = 'UK2njlcxp5gvuywkd12ryqb81x7'
)
BEGIN
    ALTER TABLE dbo.test_results DROP CONSTRAINT UK2njlcxp5gvuywkd12ryqb81x7;
END;
GO

-- Fallback for environments where the auto-generated unique index has another
-- name, or where it is a UNIQUE CONSTRAINT (not a plain index). This drops any
-- single-column unique key on record_id; the business rule (many results per
-- record) is enforced in the application instead.
DECLARE @dropSql NVARCHAR(MAX) = N'';
SELECT @dropSql = @dropSql
    + N'ALTER TABLE dbo.test_results DROP '
    + CASE WHEN i.is_unique_constraint = 1 THEN N'CONSTRAINT ' ELSE N'INDEX ' END
    + QUOTENAME(i.name) + N';' + NCHAR(10)
FROM sys.indexes i
JOIN sys.index_columns ic
    ON ic.object_id = i.object_id AND ic.index_id = i.index_id
JOIN sys.columns c
    ON c.object_id = ic.object_id AND c.column_id = ic.column_id
WHERE i.object_id = OBJECT_ID('dbo.test_results')
  AND i.is_unique = 1
  AND i.is_primary_key = 0
  AND i.type_desc = 'NONCLUSTERED'
  AND c.name = 'record_id'
  AND (SELECT COUNT(*) FROM sys.index_columns ic2
       WHERE ic2.object_id = i.object_id AND ic2.index_id = i.index_id) = 1;

IF @dropSql <> N''
BEGIN
    EXEC sp_executesql @dropSql;
END;
GO

-- 3. Add a supporting (non unique) index for lookups by medical record.
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.test_results')
      AND name = 'IX_test_results_record_id'
)
BEGIN
    CREATE INDEX IX_test_results_record_id ON dbo.test_results (record_id);
END;
GO

-- 4. Optional: enforce record codes unique. New rows always get one from the
--    application; legacy rows are allowed to stay NULL.
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.medical_records')
      AND name = 'IX_medical_records_record_code'
)
BEGIN
    CREATE UNIQUE INDEX IX_medical_records_record_code
        ON dbo.medical_records (record_code)
        WHERE record_code IS NOT NULL;
END;
GO

-- ============================================================================
-- Verification queries (read-only, run after the migration)
-- ============================================================================
-- SELECT c.name, c.is_nullable FROM sys.columns c
--  WHERE c.object_id = OBJECT_ID('dbo.medical_records') AND c.name = 'appointment_id';
-- SELECT i.name, i.is_unique FROM sys.indexes i
--  WHERE i.object_id = OBJECT_ID('dbo.test_results');
