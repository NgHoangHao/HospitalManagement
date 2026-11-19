-- ============================================================================
-- V12: allow NULL on appointments.doctor_id
-- ============================================================================
-- Appointment now references ScheduleAssignment (schedule_id -> doctor_id) and
-- no longer maps a standalone doctor_id column on the JPA entity.
-- Legacy schemas kept appointments.doctor_id NOT NULL, which caused every new
-- appointment INSERT after payment confirmation to fail with a SQL NOT NULL error.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo'
      AND TABLE_NAME = 'appointments'
      AND COLUMN_NAME = 'doctor_id'
      AND IS_NULLABLE = 'NO'
)
BEGIN
    ALTER TABLE dbo.appointments ALTER COLUMN doctor_id UNIQUEIDENTIFIER NULL;
END;
GO
