-- ============================================================================
-- V4: services performed during a visit
-- ============================================================================
-- A medical record now remembers which hospital services were performed, so the
-- next doctor can see the full history and the invoice can be generated from it.
--
-- Additive and idempotent: no column is dropped and no existing row changes.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF OBJECT_ID('dbo.medical_record_services') IS NULL
BEGIN
    CREATE TABLE dbo.medical_record_services (
        record_service_id UNIQUEIDENTIFIER NOT NULL
            CONSTRAINT PK_medical_record_services PRIMARY KEY
            CONSTRAINT DF_mrs_id DEFAULT NEWID(),
        record_id         UNIQUEIDENTIFIER NOT NULL,
        service_id        UNIQUEIDENTIFIER NOT NULL,
        quantity          INT NOT NULL
            CONSTRAINT DF_mrs_quantity DEFAULT 1,
        unit_price        DECIMAL(18, 2) NULL,
        created_at        DATETIME2 NOT NULL
            CONSTRAINT DF_mrs_created DEFAULT SYSDATETIME()
    );
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_mrs_record'
)
BEGIN
    ALTER TABLE dbo.medical_record_services WITH NOCHECK
        ADD CONSTRAINT FK_mrs_record FOREIGN KEY (record_id)
            REFERENCES dbo.medical_records (record_id);
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_mrs_service'
)
BEGIN
    ALTER TABLE dbo.medical_record_services WITH NOCHECK
        ADD CONSTRAINT FK_mrs_service FOREIGN KEY (service_id)
            REFERENCES dbo.services (service_id);
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.medical_record_services')
      AND name = 'IX_mrs_record'
)
BEGIN
    CREATE INDEX IX_mrs_record ON dbo.medical_record_services (record_id);
END;
GO

-- Verification (read-only)
-- SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.medical_record_services');
