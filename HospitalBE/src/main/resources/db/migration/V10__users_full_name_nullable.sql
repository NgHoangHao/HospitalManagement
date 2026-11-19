-- ============================================================================
-- V10: allow NULL on users.full_name (and store as NVARCHAR for Vietnamese)
-- ============================================================================
-- Patient registration is a two-step KYC flow:
--   1. POST /api/v1/patients creates the account with email/phone/password only
--      (full_name is not collected yet).
--   2. POST /api/v1/patients/register fills full_name/address/gender/dob after
--      CCCD verification.
-- Older schemas had full_name VARCHAR(255) NOT NULL, causing step 1 to fail.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo'
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'full_name'
      AND (IS_NULLABLE = 'NO' OR DATA_TYPE <> 'nvarchar')
)
BEGIN
    ALTER TABLE dbo.users ALTER COLUMN full_name NVARCHAR(255) NULL;
END;
GO
