-- ============================================================================
-- V6: patient chooses the payment method
-- ============================================================================
-- After closing the visit the patient picks how to pay:
--   BANK_TRANSFER -> invoice stays PENDING and the QR code is shown
--   CASH          -> invoice becomes AWAITING_CASH and the cashier collects it,
--                    which also closes the visit if the patient had not.
--
-- Additive and idempotent.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Chosen payment method ----------------------------------------------------
IF COL_LENGTH('dbo.invoices', 'preferred_payment_method') IS NULL
BEGIN
    ALTER TABLE dbo.invoices ADD preferred_payment_method VARCHAR(20) NULL;
END;
GO

-- 2. Allow the AWAITING_CASH status ------------------------------------------
DECLARE @dropSql NVARCHAR(MAX) = N'';
SELECT @dropSql = @dropSql
    + N'ALTER TABLE dbo.invoices DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';' + NCHAR(10)
FROM sys.check_constraints cc
JOIN sys.columns c
    ON c.object_id = cc.parent_object_id
   AND c.column_id = cc.parent_column_id
WHERE cc.parent_object_id = OBJECT_ID('dbo.invoices')
  AND c.name = 'status';

IF @dropSql <> N''
BEGIN
    EXEC sp_executesql @dropSql;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID('dbo.invoices')
      AND name = 'CK_invoices_status'
)
BEGIN
    ALTER TABLE dbo.invoices WITH CHECK
        ADD CONSTRAINT CK_invoices_status CHECK (
            [status] IN ('PENDING', 'AWAITING_CASH', 'PAID', 'PARTIAL',
                         'REFUNDED', 'CANCELLED', 'FAILED')
        );
END;
GO

-- Verification (read-only)
-- SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoices')
--  AND name = 'preferred_payment_method';
-- SELECT definition FROM sys.check_constraints WHERE name = 'CK_invoices_status';
