-- ============================================================================
-- V9: doctor availability status
-- ============================================================================
-- Doctors broadcast their availability (AVAILABLE / BUSY / OFFLINE) so the
-- doctor workspace header and the sidebar reflect the real server state instead
-- of browser-local storage. Additive and idempotent.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF COL_LENGTH('dbo.doctors', 'status') IS NULL
BEGIN
    ALTER TABLE dbo.doctors ADD [status] NVARCHAR(20) NULL;
END;
GO

UPDATE dbo.doctors SET [status] = 'AVAILABLE' WHERE [status] IS NULL;
GO

-- Verification (read-only)
-- SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.doctors') AND name = 'status';
