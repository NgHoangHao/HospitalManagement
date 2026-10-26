-- ============================================================================
-- Manual migration V2: align the users.status CHECK constraint with UserStatus
-- ============================================================================
-- Problem
--   com.example.HospitalBE.user.enums.UserStatus declares four values
--   (ACTIVE, INACTIVE, DELETED, FORGOT_PASS) but dbo.users still has the old
--   constraint CK__users__status__19DFD96B that only allows ACTIVE / INACTIVE.
--   Any UPDATE that writes DELETED (UserService.softDeleteUser) or
--   FORGOT_PASS (AuthService.verifyForgotOTP) fails with:
--     The UPDATE statement conflicted with the CHECK constraint
--     "CK__users__status__19DFD96B".
--
-- What this script does
--   Replaces that constraint with one that allows the four enum values.
--   It does not touch data, does not add/remove columns and is idempotent.
--
-- Not executed by the generator. Run manually, after a backup.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Drop every existing CHECK constraint on dbo.users(status). The generated
--    name differs between environments, so look it up instead of hardcoding it.
DECLARE @dropSql NVARCHAR(MAX) = N'';
SELECT @dropSql = @dropSql
    + N'ALTER TABLE dbo.users DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';' + NCHAR(10)
FROM sys.check_constraints cc
JOIN sys.columns c
    ON c.object_id = cc.parent_object_id
   AND c.column_id = cc.parent_column_id
WHERE cc.parent_object_id = OBJECT_ID('dbo.users')
  AND c.name = 'status';

IF @dropSql <> N''
BEGIN
    EXEC sp_executesql @dropSql;
END;
GO

-- 2. Recreate it with every value declared in UserStatus.
IF NOT EXISTS (
    SELECT 1
    FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.users')
      AND name = 'CK_users_status'
)
BEGIN
    ALTER TABLE dbo.users WITH CHECK
        ADD CONSTRAINT CK_users_status CHECK (
            [status] IN ('ACTIVE', 'INACTIVE', 'DELETED', 'FORGOT_PASS')
        );
END;
GO

-- ============================================================================
-- Verification (read-only, run after the migration)
-- ============================================================================
-- SELECT name, definition FROM sys.check_constraints
--  WHERE parent_object_id = OBJECT_ID('dbo.users');
-- Expected: CK_users_status -> ([status]='ACTIVE' OR ... OR [status]='FORGOT_PASS')
--
-- SELECT status, COUNT(*) FROM dbo.users GROUP BY status;
--
-- Smoke test (transaction is rolled back, nothing is kept):
-- BEGIN TRAN;
--   UPDATE dbo.users SET status = 'FORGOT_PASS' WHERE user_id = (SELECT TOP 1 user_id FROM dbo.users);
--   UPDATE dbo.users SET status = 'DELETED'     WHERE user_id = (SELECT TOP 1 user_id FROM dbo.users);
--   UPDATE dbo.users SET status = 'ACTIVE'      WHERE user_id = (SELECT TOP 1 user_id FROM dbo.users);
-- ROLLBACK;
