-- ============================================================================
-- V7: service requests (doctor orders a catalog service during a visit)
-- ============================================================================
-- The doctor orders services directly; there is no patient accept/decline step
-- because the service is part of the treatment. Each request moves through:
--
--   ORDERED -> QUEUED -> IN_PROGRESS -> COMPLETED
--                  ^         |
--                  |         v
--                  +---- ON_HOLD
--   any non-final state -> CANCELLED
--
-- There is no queue number: staff see the room's pending list ordered by the
-- time the doctor ordered it (created_at), so patients are served in that order.
--
-- Additive and idempotent.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Lifecycle columns --------------------------------------------------------
IF COL_LENGTH('dbo.medical_record_services', 'status') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD status VARCHAR(20) NOT NULL
        CONSTRAINT DF_mrs_status DEFAULT 'QUEUED';
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'clinical_reason') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD clinical_reason NVARCHAR(1000) NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'instructions') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD instructions NVARCHAR(1000) NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'room_id') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD room_id UNIQUEIDENTIFIER NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'assigned_at') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD assigned_at DATETIME2 NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'performed_by') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD performed_by UNIQUEIDENTIFIER NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'started_at') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD started_at DATETIME2 NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'completed_at') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD completed_at DATETIME2 NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'completion_notes') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD completion_notes NVARCHAR(2000) NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'test_result_id') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD test_result_id UNIQUEIDENTIFIER NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'cancel_reason') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD cancel_reason NVARCHAR(500) NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'hold_reason') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD hold_reason NVARCHAR(500) NULL;
END;
GO

IF COL_LENGTH('dbo.medical_record_services', 'updated_at') IS NULL
BEGIN
    ALTER TABLE dbo.medical_record_services ADD updated_at DATETIME2 NULL;
END;
GO

-- 2. Foreign keys -------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_mrs_room')
BEGIN
    ALTER TABLE dbo.medical_record_services WITH NOCHECK
        ADD CONSTRAINT FK_mrs_room FOREIGN KEY (room_id)
            REFERENCES dbo.rooms (room_id);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_mrs_test_result')
BEGIN
    ALTER TABLE dbo.medical_record_services WITH NOCHECK
        ADD CONSTRAINT FK_mrs_test_result FOREIGN KEY (test_result_id)
            REFERENCES dbo.test_results (test_result_id);
END;
GO

-- 3. Status CHECK -------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.medical_record_services')
      AND name = 'CK_mrs_status'
)
BEGIN
    ALTER TABLE dbo.medical_record_services WITH CHECK
        ADD CONSTRAINT CK_mrs_status CHECK (
            [status] IN ('ORDERED', 'QUEUED', 'IN_PROGRESS',
                         'COMPLETED', 'ON_HOLD', 'CANCELLED')
        );
END;
GO

-- 4. Indexes ------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.medical_record_services')
      AND name = 'IX_mrs_status_created'
)
BEGIN
    CREATE INDEX IX_mrs_status_created
        ON dbo.medical_record_services (status, created_at);
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.medical_record_services')
      AND name = 'IX_mrs_room_status'
)
BEGIN
    CREATE INDEX IX_mrs_room_status
        ON dbo.medical_record_services (room_id, status);
END;
GO

-- 5. Backfill existing rows ---------------------------------------------------
-- Rows created before this feature already represent performed services.
UPDATE dbo.medical_record_services
   SET status = 'COMPLETED',
       completed_at = created_at,
       updated_at = created_at
 WHERE status = 'QUEUED'
   AND completed_at IS NULL
   AND created_at < SYSUTCDATETIME();
GO

-- Verification (read-only)
-- SELECT status, COUNT(*) FROM dbo.medical_record_services GROUP BY status;
-- SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.medical_record_services');
