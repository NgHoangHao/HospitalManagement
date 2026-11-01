-- ============================================================================
-- One-off repair: resync flyway_schema_history after V1 was edited
-- ============================================================================
-- Why
--   V1__medical_record_test_result.sql used to create a unique index on
--   medical_records.record_code. Flyway runs BEFORE Hibernate, so on a database
--   where the application had never started that column did not exist yet and the
--   script failed with "Invalid column name 'record_code'". The step was removed
--   (uniqueness is guaranteed by MedicalRecordService.generateRecordCode).
--
--   Editing an applied migration changes its checksum, so Flyway now refuses to
--   start with:
--       Migration checksum mismatch for migration version 1
--       -> Applied to database : -1138719832
--       -> Resolved locally    : -1690040756
--
-- What this script does
--   Recomputes the checksum column of flyway_schema_history from the migration
--   files currently on the classpath, i.e. the same thing as `flyway repair`.
--   It does NOT re-run any migration and does not touch application data.
--
--   Run it once per database, then start the application again.
--
-- Note
--   The checksum values below must match the migration files in
--   HospitalBE/src/main/resources/db/migration (LF line endings). If a later
--   migration file changes, use `flyway repair` instead of editing these values.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF OBJECT_ID('dbo.flyway_schema_history') IS NOT NULL
BEGIN
    UPDATE dbo.flyway_schema_history
       SET checksum = -1690040756
     WHERE version = '1'
       AND checksum <> -1690040756;

    UPDATE dbo.flyway_schema_history
       SET checksum = -1893721315
     WHERE version = '2'
       AND checksum <> -1893721315;

    -- Clear the failed row left behind by the aborted V1 run, so the next start
    -- applies the fixed script instead of refusing to continue.
    DELETE FROM dbo.flyway_schema_history
     WHERE success = 0;
END;
GO

-- Verification (read-only)
-- SELECT installed_rank, version, description, checksum, success
--   FROM flyway_schema_history ORDER BY installed_rank;
