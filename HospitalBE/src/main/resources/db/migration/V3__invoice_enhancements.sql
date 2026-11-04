-- ============================================================================
-- V3: invoice enhancements
-- ============================================================================
-- 1. invoices.invoice_code          printable invoice number (INV-yyyy-######)
-- 2. invoice_details.quantity       one row per service, quantity defaults to 1
-- 3. invoices.appointment_id        links the invoice to the visit it bills
-- 4. invoices.status CHECK          the enum has FAILED but the old constraint
--                                   only allowed 5 values (same class of bug as
--                                   CK__users__status__)
--
-- Additive and idempotent. No column is dropped and no data is rewritten.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. invoice_code -------------------------------------------------------------
IF COL_LENGTH('dbo.invoices', 'invoice_code') IS NULL
BEGIN
    ALTER TABLE dbo.invoices ADD invoice_code VARCHAR(30) NULL;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.invoices')
      AND name = 'IX_invoices_invoice_code'
)
BEGIN
    CREATE UNIQUE INDEX IX_invoices_invoice_code
        ON dbo.invoices (invoice_code)
        WHERE invoice_code IS NOT NULL;
END;
GO

-- 2. invoice_details.quantity -------------------------------------------------
IF COL_LENGTH('dbo.invoice_details', 'quantity') IS NULL
BEGIN
    ALTER TABLE dbo.invoice_details ADD quantity INT NOT NULL
        CONSTRAINT DF_invoice_details_quantity DEFAULT 1;
END;
GO

-- 3. invoices.appointment_id --------------------------------------------------
IF COL_LENGTH('dbo.invoices', 'appointment_id') IS NULL
BEGIN
    ALTER TABLE dbo.invoices ADD appointment_id UNIQUEIDENTIFIER NULL;
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_invoices_appointment'
)
BEGIN
    ALTER TABLE dbo.invoices WITH NOCHECK
        ADD CONSTRAINT FK_invoices_appointment FOREIGN KEY (appointment_id)
            REFERENCES dbo.appointments (appointment_id);
END;
GO

-- 4. invoices.status CHECK: allow every value of InvoiceStatus ----------------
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
            [status] IN ('PENDING', 'PAID', 'PARTIAL', 'REFUNDED', 'CANCELLED', 'FAILED')
        );
END;
GO

-- Verification (read-only)
-- SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.invoices');
-- SELECT name, definition FROM sys.check_constraints WHERE parent_object_id = OBJECT_ID('dbo.invoices');
