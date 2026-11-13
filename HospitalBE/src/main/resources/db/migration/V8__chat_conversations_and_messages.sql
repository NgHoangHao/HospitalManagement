-- ============================================================================
-- V8: Post-visit & consultation chat between patients and attending doctors
-- ============================================================================
-- Allows a patient to chat with any doctor with whom the patient has had an
-- appointment (BOOKED, COMPLETED, CLOSED). Conversations and messages are
-- persisted in SQL Server and delivered in real time over STOMP / WebSocket.
--
-- Additive and idempotent.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. Chat conversations table ------------------------------------------------
IF OBJECT_ID('dbo.chat_conversations', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.chat_conversations (
        conversation_id UNIQUEIDENTIFIER NOT NULL
            CONSTRAINT PK_chat_conversations PRIMARY KEY,
        patient_id      UNIQUEIDENTIFIER NOT NULL,
        doctor_id       UNIQUEIDENTIFIER NOT NULL,
        status          VARCHAR(20)      NOT NULL
            CONSTRAINT DF_chat_conv_status DEFAULT 'ACTIVE',
        last_message    NVARCHAR(1000)   NULL,
        last_message_at DATETIME2        NULL,
        created_at      DATETIME2        NOT NULL
            CONSTRAINT DF_chat_conv_created DEFAULT SYSUTCDATETIME(),
        updated_at      DATETIME2        NOT NULL
            CONSTRAINT DF_chat_conv_updated DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_chat_conv_patient FOREIGN KEY (patient_id)
            REFERENCES dbo.patients (user_id),
        CONSTRAINT FK_chat_conv_doctor FOREIGN KEY (doctor_id)
            REFERENCES dbo.doctors (user_id),
        CONSTRAINT UQ_chat_conv_patient_doctor UNIQUE (patient_id, doctor_id),
        CONSTRAINT CK_chat_conv_status CHECK (status IN ('ACTIVE', 'CLOSED'))
    );
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.chat_conversations')
      AND name = 'IX_chat_conv_patient_updated'
)
BEGIN
    CREATE INDEX IX_chat_conv_patient_updated
        ON dbo.chat_conversations (patient_id, updated_at DESC);
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.chat_conversations')
      AND name = 'IX_chat_conv_doctor_updated'
)
BEGIN
    CREATE INDEX IX_chat_conv_doctor_updated
        ON dbo.chat_conversations (doctor_id, updated_at DESC);
END;
GO

-- 2. Chat messages table -----------------------------------------------------
IF OBJECT_ID('dbo.chat_messages', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.chat_messages (
        message_id      UNIQUEIDENTIFIER NOT NULL
            CONSTRAINT PK_chat_messages PRIMARY KEY,
        conversation_id UNIQUEIDENTIFIER NOT NULL,
        sender_id       UNIQUEIDENTIFIER NOT NULL,
        sender_role     VARCHAR(20)      NOT NULL,
        content         NVARCHAR(2000)   NOT NULL,
        attachment_url  NVARCHAR(500)    NULL,
        is_read         BIT              NOT NULL
            CONSTRAINT DF_chat_msg_is_read DEFAULT 0,
        created_at      DATETIME2        NOT NULL
            CONSTRAINT DF_chat_msg_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_chat_msg_conversation FOREIGN KEY (conversation_id)
            REFERENCES dbo.chat_conversations (conversation_id) ON DELETE CASCADE,
        CONSTRAINT FK_chat_msg_sender FOREIGN KEY (sender_id)
            REFERENCES dbo.users (user_id),
        CONSTRAINT CK_chat_msg_sender_role CHECK (sender_role IN ('PATIENT', 'DOCTOR'))
    );
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.chat_messages')
      AND name = 'IX_chat_msg_conv_created'
)
BEGIN
    CREATE INDEX IX_chat_msg_conv_created
        ON dbo.chat_messages (conversation_id, created_at ASC);
END;
GO

