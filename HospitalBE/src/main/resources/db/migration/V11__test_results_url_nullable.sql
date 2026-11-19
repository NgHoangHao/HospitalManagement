-- ============================================================================
-- V11: allow NULL on test_results.test_result_url
-- ============================================================================
-- Completing a service request with text lab findings (testType, testName,
-- interpretation) creates a TestResult without an uploaded attachment file.
-- Older schemas had test_result_url NOT NULL, causing HTTP 500 on completion.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'dbo'
      AND TABLE_NAME = 'test_results'
      AND COLUMN_NAME = 'test_result_url'
      AND IS_NULLABLE = 'NO'
)
BEGIN
    ALTER TABLE dbo.test_results ALTER COLUMN test_result_url NVARCHAR(500) NULL;
END;
GO
