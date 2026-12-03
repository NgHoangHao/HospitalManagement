-- ============================================================================
-- V12: Scope schedule_generations to department
-- ============================================================================
-- Allows each department manager to generate, publish, cancel, and regenerate
-- schedules independently for their own department within the same (year, month):
--   1. Adds nullable department_id FK on dbo.schedule_generations (preserving
--      legacy/seeded hospital-wide rows where department_id IS NULL).
--   2. Drops the global uk_generation_year_month (year_value, month_value)
--      unique constraint/index that blocked other departments from generating
--      schedules in the same month.
--   3. Adds a filtered unique index per (department_id, year_value, month_value)
--      for active (non-CANCELLED, non-FAILED) generations.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Add department_id column & FK if missing --------------------------------
IF COL_LENGTH('dbo.schedule_generations', 'department_id') IS NULL
BEGIN
    ALTER TABLE dbo.schedule_generations
        ADD department_id UNIQUEIDENTIFIER NULL;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE parent_object_id = OBJECT_ID('dbo.schedule_generations')
      AND name = 'FK_schedule_generations_dept'
)
BEGIN
    ALTER TABLE dbo.schedule_generations WITH CHECK
        ADD CONSTRAINT FK_schedule_generations_dept
            FOREIGN KEY (department_id) REFERENCES dbo.departments (department_id);
END;
GO

-- 2. Drop legacy global (year_value, month_value) unique constraint/index -----
DECLARE @dropGenUq NVARCHAR(MAX) = N'';
SELECT @dropGenUq = @dropGenUq
    + N'ALTER TABLE dbo.schedule_generations DROP '
    + CASE WHEN i.is_unique_constraint = 1 THEN N'CONSTRAINT ' ELSE N'INDEX ' END
    + QUOTENAME(i.name) + N';' + NCHAR(10)
FROM sys.indexes i
WHERE i.object_id = OBJECT_ID('dbo.schedule_generations')
  AND i.is_unique = 1
  AND i.is_primary_key = 0
  AND i.has_filter = 0
  AND NOT EXISTS (
      SELECT 1
      FROM sys.index_columns ic
      JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
      WHERE ic.object_id = i.object_id
        AND ic.index_id = i.index_id
        AND c.name = 'department_id'
  );

IF @dropGenUq <> N''
    EXEC sp_executesql @dropGenUq;
GO

-- 3. Add filtered unique index per active department generation ---------------
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.schedule_generations')
      AND name = 'UX_schedule_generations_dept_year_month_active'
)
BEGIN
    CREATE UNIQUE INDEX UX_schedule_generations_dept_year_month_active
        ON dbo.schedule_generations (department_id, year_value, month_value)
        WHERE department_id IS NOT NULL
          AND [status] IN ('CREATED', 'RUNNING', 'GENERATED', 'VALIDATED', 'PUBLISHED');
END;
GO
