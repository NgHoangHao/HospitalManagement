-- ============================================================================
-- V13: Keep only Morning (07:30-11:30) and Afternoon (13:00-17:00) shifts active
-- ============================================================================
-- V11__seed_hospital_data.sql seeded an active NIGHT/evening shift
-- (18:00-22:00) and a sample NIGHT assignment. Doctors should currently be
-- scheduled only in MORNING (07:30-11:30) and AFTERNOON (13:00-17:00) shifts.
-- Editing V11 directly would break Flyway checksum validation on existing DBs,
-- so V13 deactivates NIGHT shifts and cancels any seeded NIGHT assignments.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

UPDATE dbo.shifts
   SET active = 0
 WHERE [type] = 'NIGHT'
   AND active = 1;
GO

UPDATE sa
   SET sa.[status] = 'CANCELLED'
  FROM dbo.schedule_assignments sa
  JOIN dbo.shifts s ON s.shift_id = sa.shift_id
 WHERE s.[type] = 'NIGHT'
   AND sa.[status] <> 'CANCELLED';
GO
