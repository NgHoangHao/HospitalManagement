-- ============================================================================
-- V0_1: Idempotent Base Schema Initialization (Pre-V1 Foundation)
-- ============================================================================
-- Initializes the 26 core tables that existed before Flyway was introduced so
-- a brand-new empty SQL Server database can boot cleanly through V0_1 -> V11
-- without needing the obsolete binary HospitalDB backup.
--
-- Safe on existing V9 databases (via spring.flyway.out-of-order=true): every
-- DDL statement is guarded by IF OBJECT_ID / IF NOT EXISTS and never drops data.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- 1. roles -------------------------------------------------------------------
IF OBJECT_ID('dbo.roles', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.roles (
        role_id     UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_roles PRIMARY KEY,
        role_name   VARCHAR(100)     NOT NULL CONSTRAINT UQ_roles_role_name UNIQUE,
        description NVARCHAR(255)    NULL,
        created_at  DATETIME2        NOT NULL CONSTRAINT DF_roles_created DEFAULT SYSDATETIME(),
        updated_at  DATETIME2        NOT NULL CONSTRAINT DF_roles_updated DEFAULT SYSDATETIME()
    );
END;
GO

-- 2. users -------------------------------------------------------------------
IF OBJECT_ID('dbo.users', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.users (
        user_id       UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_users PRIMARY KEY,
        full_name     NVARCHAR(255)    NULL,
        email         VARCHAR(255)     NOT NULL CONSTRAINT UQ_users_email UNIQUE,
        phone         VARCHAR(20)      NULL,
        password      VARCHAR(255)     NOT NULL,
        date_of_birth DATE             NULL,
        gender        VARCHAR(20)      NULL,
        address       NVARCHAR(255)    NULL,
        avatar        VARCHAR(500)     NULL,
        status        VARCHAR(255)     NOT NULL,
        created_at    DATETIME2        NOT NULL CONSTRAINT DF_users_created DEFAULT SYSDATETIME(),
        updated_at    DATETIME2        NOT NULL CONSTRAINT DF_users_updated DEFAULT SYSDATETIME(),
        CONSTRAINT CK_users_gender CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE', 'OTHER')),
        CONSTRAINT CK_users_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'DELETED', 'FORGOT_PASS'))
    );
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes i
    JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
    JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
    WHERE i.object_id = OBJECT_ID('dbo.users')
      AND i.is_unique = 1
      AND c.name = 'phone'
)
BEGIN
    CREATE UNIQUE INDEX UX_users_phone ON dbo.users (phone) WHERE phone IS NOT NULL;
END;
GO

-- 3. user_roles --------------------------------------------------------------
IF OBJECT_ID('dbo.user_roles', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.user_roles (
        user_id UNIQUEIDENTIFIER NOT NULL,
        role_id UNIQUEIDENTIFIER NOT NULL,
        CONSTRAINT FK_user_roles_user FOREIGN KEY (user_id) REFERENCES dbo.users (user_id),
        CONSTRAINT FK_user_roles_role FOREIGN KEY (role_id) REFERENCES dbo.roles (role_id)
    );
END;
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID('dbo.user_roles') AND name = 'IX_user_roles_user_role'
)
BEGIN
    CREATE INDEX IX_user_roles_user_role ON dbo.user_roles (user_id, role_id);
END;
GO

-- 4. admins ------------------------------------------------------------------
IF OBJECT_ID('dbo.admins', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.admins (
        user_id UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_admins PRIMARY KEY,
        CONSTRAINT FK_admins_user FOREIGN KEY (user_id) REFERENCES dbo.users (user_id)
    );
END;
GO

-- 5. departments -------------------------------------------------------------
IF OBJECT_ID('dbo.departments', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.departments (
        department_id   UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_departments PRIMARY KEY,
        department_name NVARCHAR(255)    NOT NULL,
        description     NVARCHAR(255)    NULL,
        status          VARCHAR(255)     NOT NULL,
        image_url       VARCHAR(500)     NULL,
        created_at      DATETIME2        NOT NULL CONSTRAINT DF_departments_created DEFAULT SYSDATETIME(),
        updated_at      DATETIME2        NOT NULL CONSTRAINT DF_departments_updated DEFAULT SYSDATETIME(),
        CONSTRAINT CK_departments_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
    );
END;
GO

-- 6. department_managers -----------------------------------------------------
IF OBJECT_ID('dbo.department_managers', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.department_managers (
        user_id       UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_department_managers PRIMARY KEY,
        department_id UNIQUEIDENTIFIER NULL,
        employee_code VARCHAR(50)      NULL,
        CONSTRAINT FK_dept_managers_user FOREIGN KEY (user_id) REFERENCES dbo.users (user_id),
        CONSTRAINT FK_dept_managers_dept FOREIGN KEY (department_id) REFERENCES dbo.departments (department_id)
    );
END;
GO

-- 7. cashiers ----------------------------------------------------------------
IF OBJECT_ID('dbo.cashiers', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.cashiers (
        user_id       UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_cashiers PRIMARY KEY,
        employee_code VARCHAR(50)      NULL,
        CONSTRAINT FK_cashiers_user FOREIGN KEY (user_id) REFERENCES dbo.users (user_id)
    );
END;
GO

-- 8. doctors -----------------------------------------------------------------
IF OBJECT_ID('dbo.doctors', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.doctors (
        user_id              UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_doctors PRIMARY KEY,
        specialty            NVARCHAR(255)    NULL,
        license_number       VARCHAR(50)      NULL,
        experience_years     INT              NOT NULL,
        monthly_target_hours INT              NOT NULL,
        status               NVARCHAR(20)     NULL,
        department_id        UNIQUEIDENTIFIER NULL,
        CONSTRAINT FK_doctors_user FOREIGN KEY (user_id) REFERENCES dbo.users (user_id),
        CONSTRAINT FK_doctors_dept FOREIGN KEY (department_id) REFERENCES dbo.departments (department_id)
    );
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes i
    JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
    JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
    WHERE i.object_id = OBJECT_ID('dbo.doctors')
      AND i.is_unique = 1
      AND c.name = 'license_number'
)
BEGIN
    CREATE UNIQUE INDEX UX_doctors_license_number ON dbo.doctors (license_number) WHERE license_number IS NOT NULL;
END;
GO

-- 9. patients ----------------------------------------------------------------
IF OBJECT_ID('dbo.patients', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.patients (
        user_id     UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_patients PRIMARY KEY,
        citizen_id  VARCHAR(255)     NULL,
        blood_sugar FLOAT            NULL,
        blood_type  FLOAT            NULL,
        weight      FLOAT            NULL,
        temperature FLOAT            NULL,
        status      VARCHAR(255)     NOT NULL,
        CONSTRAINT FK_patients_user FOREIGN KEY (user_id) REFERENCES dbo.users (user_id),
        CONSTRAINT CK_patients_status CHECK (status IN ('UNVERIFIED', 'VERIFIED'))
    );
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes i
    JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
    JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
    WHERE i.object_id = OBJECT_ID('dbo.patients')
      AND i.is_unique = 1
      AND c.name = 'citizen_id'
)
BEGIN
    CREATE UNIQUE INDEX UX_patients_citizen_id ON dbo.patients (citizen_id) WHERE citizen_id IS NOT NULL;
END;
GO

-- 10. rooms ------------------------------------------------------------------
IF OBJECT_ID('dbo.rooms', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.rooms (
        room_id       UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_rooms PRIMARY KEY,
        room_name     NVARCHAR(255)    NOT NULL,
        room_number   VARCHAR(20)      NOT NULL CONSTRAINT UQ_rooms_room_number UNIQUE,
        floor         NVARCHAR(255)    NOT NULL,
        department_id UNIQUEIDENTIFIER NULL,
        room_type     VARCHAR(50)      NULL,
        status        VARCHAR(255)     NOT NULL,
        capacity      INT              NULL,
        created_at    DATETIME2        NOT NULL CONSTRAINT DF_rooms_created DEFAULT SYSDATETIME(),
        updated_at    DATETIME2        NOT NULL CONSTRAINT DF_rooms_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_rooms_dept FOREIGN KEY (department_id) REFERENCES dbo.departments (department_id),
        CONSTRAINT CK_rooms_room_type CHECK (room_type IS NULL OR room_type IN ('CONSULTATION', 'TREATMENT', 'LAB', 'SURGERY', 'OTHER')),
        CONSTRAINT CK_rooms_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
    );
END;
GO

-- 11. shifts -----------------------------------------------------------------
IF OBJECT_ID('dbo.shifts', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.shifts (
        shift_id         UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_shifts PRIMARY KEY,
        shift_code       VARCHAR(50)      NOT NULL CONSTRAINT uk_shift_code UNIQUE,
        shift_name       NVARCHAR(255)    NOT NULL,
        start_time       TIME             NOT NULL,
        end_time         TIME             NOT NULL,
        duration_minutes INT              NOT NULL,
        type             VARCHAR(30)      NOT NULL,
        overnight        BIT              NOT NULL,
        active           BIT              NOT NULL,
        CONSTRAINT CK_shifts_type CHECK (type IN ('MORNING', 'AFTERNOON', 'NIGHT'))
    );
END;
GO

-- 12. services ---------------------------------------------------------------
IF OBJECT_ID('dbo.services', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.services (
        service_id    UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_services PRIMARY KEY,
        department_id UNIQUEIDENTIFIER NOT NULL,
        service_name  NVARCHAR(255)    NOT NULL,
        description   NVARCHAR(255)    NULL,
        price         DECIMAL(18, 2)   NULL,
        is_active     BIT              NOT NULL CONSTRAINT DF_services_active DEFAULT 1,
        created_at    DATETIME2        NOT NULL CONSTRAINT DF_services_created DEFAULT SYSDATETIME(),
        updated_at    DATETIME2        NOT NULL CONSTRAINT DF_services_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_services_dept FOREIGN KEY (department_id) REFERENCES dbo.departments (department_id)
    );
END;
GO

-- 13. schedule_generations ---------------------------------------------------
IF OBJECT_ID('dbo.schedule_generations', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.schedule_generations (
        id               UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_schedule_generations PRIMARY KEY,
        year_value       INT              NOT NULL,
        month_value      INT              NOT NULL,
        status           VARCHAR(30)      NOT NULL,
        started_at       DATETIME2        NULL,
        completed_at     DATETIME2        NULL,
        total_doctors    INT              NOT NULL,
        target_minutes   INT              NOT NULL,
        assigned_minutes INT              NOT NULL,
        shortage_minutes INT              NOT NULL,
        error_message    VARCHAR(1000)    NULL,
        CONSTRAINT uk_generation_year_month UNIQUE (year_value, month_value),
        CONSTRAINT CK_schedule_generations_status CHECK (
            status IN ('CREATED', 'RUNNING', 'GENERATED', 'VALIDATED', 'FAILED', 'PUBLISHED', 'CANCELLED')
        )
    );
END;
GO

-- 14. schedule_assignments ---------------------------------------------------
IF OBJECT_ID('dbo.schedule_assignments', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.schedule_assignments (
        id              UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_schedule_assignments PRIMARY KEY,
        generation_id   UNIQUEIDENTIFIER NULL,
        doctor_id       UNIQUEIDENTIFIER NOT NULL,
        department_id   UNIQUEIDENTIFIER NOT NULL,
        shift_id        UNIQUEIDENTIFIER NOT NULL,
        room_id         UNIQUEIDENTIFIER NULL,
        work_date       DATE             NOT NULL,
        assignment_type VARCHAR(30)      NOT NULL,
        working_minutes INT              NOT NULL,
        overtime        BIT              NOT NULL,
        status          VARCHAR(30)      NOT NULL,
        CONSTRAINT uk_generation_doctor_date_shift UNIQUE (generation_id, doctor_id, work_date, shift_id),
        CONSTRAINT FK_sched_assign_gen FOREIGN KEY (generation_id) REFERENCES dbo.schedule_generations (id),
        CONSTRAINT FK_sched_assign_doc FOREIGN KEY (doctor_id) REFERENCES dbo.doctors (user_id),
        CONSTRAINT FK_sched_assign_dept FOREIGN KEY (department_id) REFERENCES dbo.departments (department_id),
        CONSTRAINT FK_sched_assign_shift FOREIGN KEY (shift_id) REFERENCES dbo.shifts (shift_id),
        CONSTRAINT FK_sched_assign_room FOREIGN KEY (room_id) REFERENCES dbo.rooms (room_id),
        CONSTRAINT CK_schedule_assignments_type CHECK (assignment_type IN ('ROOM_ASSIGNED', 'HOSPITAL_DUTY')),
        CONSTRAINT CK_schedule_assignments_status CHECK (status IN ('GENERATED', 'MANUAL', 'PUBLISHED', 'CANCELLED'))
    );
END;
GO

-- 15. schedule_summaries -----------------------------------------------------
IF OBJECT_ID('dbo.schedule_summaries', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.schedule_summaries (
        id                    UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_schedule_summaries PRIMARY KEY,
        generation_id         UNIQUEIDENTIFIER NOT NULL,
        doctor_id             UNIQUEIDENTIFIER NOT NULL,
        target_minutes        INT              NOT NULL,
        assigned_minutes      INT              NOT NULL,
        shortage_minutes      INT              NOT NULL,
        room_assigned_minutes INT              NOT NULL,
        hospital_duty_minutes INT              NOT NULL,
        target_fulfilled      BIT              NOT NULL,
        CONSTRAINT uk_summary_generation_doctor UNIQUE (generation_id, doctor_id),
        CONSTRAINT FK_sched_summary_gen FOREIGN KEY (generation_id) REFERENCES dbo.schedule_generations (id),
        CONSTRAINT FK_sched_summary_doc FOREIGN KEY (doctor_id) REFERENCES dbo.doctors (user_id)
    );
END;
GO

-- 16. schedule_violations ----------------------------------------------------
IF OBJECT_ID('dbo.schedule_violations', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.schedule_violations (
        id            UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_schedule_violations PRIMARY KEY,
        generation_id UNIQUEIDENTIFIER NOT NULL,
        doctor_id     UNIQUEIDENTIFIER NULL,
        work_date     DATE             NULL,
        type          VARCHAR(40)      NOT NULL,
        message       VARCHAR(1000)    NOT NULL,
        minutes       INT              NOT NULL,
        CONSTRAINT FK_sched_violation_gen FOREIGN KEY (generation_id) REFERENCES dbo.schedule_generations (id),
        CONSTRAINT FK_sched_violation_doc FOREIGN KEY (doctor_id) REFERENCES dbo.doctors (user_id),
        CONSTRAINT CK_schedule_violations_type CHECK (
            type IN ('TARGET_SHORTAGE', 'INVALID_DOCTOR_DEPARTMENT', 'ROOM_CAPACITY_EXCEEDED', 'SHIFT_OVERLAP')
        )
    );
END;
GO

-- 17. appointments -----------------------------------------------------------
IF OBJECT_ID('dbo.appointments', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.appointments (
        appointment_id       UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_appointments PRIMARY KEY,
        patient_id           UNIQUEIDENTIFIER NOT NULL,
        schedule_id          UNIQUEIDENTIFIER NOT NULL,
        start_time           DATETIME2        NOT NULL,
        end_time             DATETIME2        NOT NULL,
        status               VARCHAR(255)     NOT NULL,
        reason               NVARCHAR(255)    NULL,
        created_at           DATETIME2        NOT NULL CONSTRAINT DF_appointments_created DEFAULT SYSDATETIME(),
        updated_at           DATETIME2        NOT NULL CONSTRAINT DF_appointments_updated DEFAULT SYSDATETIME(),
        queue_number         INT              NOT NULL,
        patient_confirmed_at DATETIME2        NULL,
        confirmed_by         UNIQUEIDENTIFIER NULL,
        CONSTRAINT FK_appointments_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients (user_id),
        CONSTRAINT FK_appointments_schedule FOREIGN KEY (schedule_id) REFERENCES dbo.schedule_assignments (id),
        CONSTRAINT CK_appointments_status CHECK (status IN ('AVAILABLE', 'LOCKED', 'BOOKED', 'COMPLETED', 'CLOSED'))
    );
END;
GO

-- Relax obsolete legacy columns if an older upgraded database still carries them.
IF EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('dbo.appointments') AND name = 'doctor_id' AND is_nullable = 0
)
BEGIN
    ALTER TABLE dbo.appointments ALTER COLUMN doctor_id UNIQUEIDENTIFIER NULL;
END;
GO

IF EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('dbo.appointments') AND name = 'slot_type' AND is_nullable = 0
)
BEGIN
    ALTER TABLE dbo.appointments ALTER COLUMN slot_type VARCHAR(50) NULL;
END;
GO

-- 18. medical_records --------------------------------------------------------
IF OBJECT_ID('dbo.medical_records', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.medical_records (
        record_id         UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_medical_records PRIMARY KEY,
        record_code       VARCHAR(30)      NULL,
        patient_id        UNIQUEIDENTIFIER NULL,
        doctor_id         UNIQUEIDENTIFIER NULL,
        appointment_id    UNIQUEIDENTIFIER NULL,
        visit_date        DATETIME2        NULL,
        symptoms          NVARCHAR(2000)   NULL,
        clinical_findings NVARCHAR(2000)   NULL,
        diagnosis         NVARCHAR(1000)   NULL,
        treatment         NVARCHAR(1000)   NULL,
        treatment_plan    NVARCHAR(2000)   NULL,
        notes             NVARCHAR(1000)   NULL,
        status            VARCHAR(30)      NULL,
        confirmed_at      DATETIME2        NULL,
        confirmed_by      UNIQUEIDENTIFIER NULL,
        cancelled_at      DATETIME2        NULL,
        cancelled_by      UNIQUEIDENTIFIER NULL,
        cancel_reason     NVARCHAR(500)    NULL,
        created_at        DATETIME2        NOT NULL CONSTRAINT DF_medical_records_created DEFAULT SYSDATETIME(),
        updated_at        DATETIME2        NOT NULL CONSTRAINT DF_medical_records_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_medical_records_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients (user_id),
        CONSTRAINT FK_medical_records_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors (user_id),
        CONSTRAINT FK_medical_records_appointment FOREIGN KEY (appointment_id) REFERENCES dbo.appointments (appointment_id),
        CONSTRAINT CK_medical_records_status CHECK (status IS NULL OR status IN ('DRAFT', 'CONFIRMED', 'CANCELLED'))
    );
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes i
    JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
    JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
    WHERE i.object_id = OBJECT_ID('dbo.medical_records')
      AND i.is_unique = 1
      AND c.name = 'record_code'
)
BEGIN
    CREATE UNIQUE INDEX UX_medical_records_record_code
        ON dbo.medical_records (record_code)
        WHERE record_code IS NOT NULL;
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes i
    JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
    JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
    WHERE i.object_id = OBJECT_ID('dbo.medical_records')
      AND i.is_unique = 1
      AND c.name = 'appointment_id'
)
BEGIN
    CREATE UNIQUE INDEX UX_medical_records_appointment_id
        ON dbo.medical_records (appointment_id)
        WHERE appointment_id IS NOT NULL;
END;
GO

-- 19. medical_record_history -------------------------------------------------
IF OBJECT_ID('dbo.medical_record_history', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.medical_record_history (
        history_id    UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_medical_record_history PRIMARY KEY,
        record_id     UNIQUEIDENTIFIER NOT NULL,
        action        VARCHAR(30)      NOT NULL,
        actor_id      UNIQUEIDENTIFIER NULL,
        reason        NVARCHAR(500)    NULL,
        snapshot_json NVARCHAR(MAX)    NULL,
        created_at    DATETIME2        NOT NULL CONSTRAINT DF_mrh_created DEFAULT SYSDATETIME(),
        CONSTRAINT CK_medical_record_history_action CHECK (action IN ('CREATE', 'UPDATE', 'CONFIRM', 'CANCEL', 'VERIFY'))
    );
END;
GO

-- 20. prescriptions ----------------------------------------------------------
IF OBJECT_ID('dbo.prescriptions', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.prescriptions (
        prescription_id UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_prescriptions PRIMARY KEY,
        record_id       UNIQUEIDENTIFIER NOT NULL CONSTRAINT UQ_prescriptions_record UNIQUE,
        created_at      DATETIME2        NOT NULL CONSTRAINT DF_prescriptions_created DEFAULT SYSDATETIME(),
        updated_at      DATETIME2        NOT NULL CONSTRAINT DF_prescriptions_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_prescriptions_record FOREIGN KEY (record_id) REFERENCES dbo.medical_records (record_id)
    );
END;
GO

-- 21. prescription_details ---------------------------------------------------
IF OBJECT_ID('dbo.prescription_details', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.prescription_details (
        prescription_detail_id UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_prescription_details PRIMARY KEY,
        prescription_id        UNIQUEIDENTIFIER NOT NULL,
        medicine_name          NVARCHAR(255)    NULL,
        quantity               INT              NOT NULL,
        instruction            NVARCHAR(1000)   NULL,
        CONSTRAINT FK_prescription_details_prescription FOREIGN KEY (prescription_id) REFERENCES dbo.prescriptions (prescription_id)
    );
END;
GO

-- 22. test_results -----------------------------------------------------------
IF OBJECT_ID('dbo.test_results', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.test_results (
        test_result_id  UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_test_results PRIMARY KEY,
        record_id       UNIQUEIDENTIFIER NOT NULL,
        test_type       NVARCHAR(50)     NULL,
        test_name       NVARCHAR(255)    NOT NULL,
        test_date       DATETIME2        NULL,
        result          NVARCHAR(1000)   NULL,
        unit            VARCHAR(50)      NULL,
        normal_range    VARCHAR(255)     NULL,
        interpretation  NVARCHAR(1000)   NULL,
        test_result_url VARCHAR(255)     NOT NULL,
        status          VARCHAR(255)     NOT NULL,
        performed_by    UNIQUEIDENTIFIER NULL,
        verified_by     UNIQUEIDENTIFIER NULL,
        verified_at     DATETIME2        NULL,
        cancelled_by    UNIQUEIDENTIFIER NULL,
        cancelled_at    DATETIME2        NULL,
        cancel_reason   NVARCHAR(500)    NULL,
        created_at      DATETIME2        NOT NULL CONSTRAINT DF_test_results_created DEFAULT SYSDATETIME(),
        updated_at      DATETIME2        NOT NULL CONSTRAINT DF_test_results_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_test_results_record FOREIGN KEY (record_id) REFERENCES dbo.medical_records (record_id),
        CONSTRAINT CK_test_results_status CHECK (status IN ('DRAFT', 'COMPLETED', 'VERIFIED', 'CANCELLED'))
    );
END;
GO

-- 23. test_result_items ------------------------------------------------------
IF OBJECT_ID('dbo.test_result_items', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.test_result_items (
        item_id         UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_test_result_items PRIMARY KEY,
        test_result_id  UNIQUEIDENTIFIER NOT NULL,
        name            NVARCHAR(255)    NOT NULL,
        item_value      VARCHAR(100)     NULL,
        unit            VARCHAR(50)      NULL,
        reference_range VARCHAR(100)     NULL,
        flag            VARCHAR(20)      NULL,
        display_order   INT              NULL,
        CONSTRAINT FK_test_result_items_result FOREIGN KEY (test_result_id) REFERENCES dbo.test_results (test_result_id),
        CONSTRAINT CK_test_result_items_flag CHECK (
            flag IS NULL OR flag IN ('HIGH', 'LOW', 'NORMAL', 'ABNORMAL', 'UNKNOWN')
        )
    );
END;
GO

-- 24. test_result_history ----------------------------------------------------
IF OBJECT_ID('dbo.test_result_history', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.test_result_history (
        history_id     UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_test_result_history PRIMARY KEY,
        test_result_id UNIQUEIDENTIFIER NOT NULL,
        action         VARCHAR(30)      NOT NULL,
        actor_id       UNIQUEIDENTIFIER NULL,
        reason         NVARCHAR(500)    NULL,
        snapshot_json  NVARCHAR(MAX)    NULL,
        created_at     DATETIME2        NOT NULL CONSTRAINT DF_trh_created DEFAULT SYSDATETIME(),
        CONSTRAINT CK_test_result_history_action CHECK (action IN ('CREATE', 'UPDATE', 'CONFIRM', 'CANCEL', 'VERIFY'))
    );
END;
GO

-- 25. invoices ---------------------------------------------------------------
IF OBJECT_ID('dbo.invoices', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.invoices (
        invoice_id               UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_invoices PRIMARY KEY,
        patient_id               UNIQUEIDENTIFIER NOT NULL,
        invoice_code             VARCHAR(30)      NULL,
        appointment_id           UNIQUEIDENTIFIER NULL,
        total_amount             DECIMAL(18, 2)   NULL,
        discount_amount          DECIMAL(18, 2)   NULL,
        vat                      DECIMAL(18, 2)   NULL,
        grand_total              DECIMAL(18, 2)   NULL,
        status                   VARCHAR(255)     NOT NULL,
        preferred_payment_method VARCHAR(20)      NULL,
        created_at               DATETIME2        NOT NULL CONSTRAINT DF_invoices_created DEFAULT SYSDATETIME(),
        updated_at               DATETIME2        NOT NULL CONSTRAINT DF_invoices_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_invoices_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients (user_id),
        CONSTRAINT FK_invoices_appointment FOREIGN KEY (appointment_id) REFERENCES dbo.appointments (appointment_id),
        CONSTRAINT CK_invoices_status CHECK (
            status IN ('PENDING', 'AWAITING_CASH', 'PAID', 'PARTIAL', 'REFUNDED', 'CANCELLED', 'FAILED')
        )
    );
END;
GO

-- 26. invoice_details --------------------------------------------------------
IF OBJECT_ID('dbo.invoice_details', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.invoice_details (
        invoice_detail_id UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_invoice_details PRIMARY KEY,
        invoice_id        UNIQUEIDENTIFIER NOT NULL,
        service_id        UNIQUEIDENTIFIER NOT NULL,
        unit_price        DECIMAL(18, 2)   NULL,
        quantity          INT              NOT NULL CONSTRAINT DF_invoice_details_quantity DEFAULT 1,
        line_total        DECIMAL(18, 2)   NULL,
        created_at        DATETIME2        NOT NULL CONSTRAINT DF_invoice_details_created DEFAULT SYSDATETIME(),
        updated_at        DATETIME2        NOT NULL CONSTRAINT DF_invoice_details_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_invoice_details_invoice FOREIGN KEY (invoice_id) REFERENCES dbo.invoices (invoice_id),
        CONSTRAINT FK_invoice_details_service FOREIGN KEY (service_id) REFERENCES dbo.services (service_id)
    );
END;
GO

-- 27. payments ---------------------------------------------------------------
IF OBJECT_ID('dbo.payments', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.payments (
        payment_id     UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_payments PRIMARY KEY,
        invoice_id     UNIQUEIDENTIFIER NOT NULL,
        amount         DECIMAL(18, 2)   NULL,
        payment_method VARCHAR(50)      NULL,
        transaction_id VARCHAR(255)     NULL,
        is_success     BIT              NOT NULL CONSTRAINT DF_payments_is_success DEFAULT 0,
        reason         NVARCHAR(255)    NULL,
        status         VARCHAR(255)     NOT NULL,
        created_at     DATETIME2        NOT NULL CONSTRAINT DF_payments_created DEFAULT SYSDATETIME(),
        updated_at     DATETIME2        NOT NULL CONSTRAINT DF_payments_updated DEFAULT SYSDATETIME(),
        CONSTRAINT FK_payments_invoice FOREIGN KEY (invoice_id) REFERENCES dbo.invoices (invoice_id),
        CONSTRAINT CK_payments_payment_method CHECK (
            payment_method IS NULL OR payment_method IN ('CASH', 'BANK_TRANSFER')
        ),
        CONSTRAINT CK_payments_status CHECK (status IN ('PENDING', 'FAILED', 'SUCCESS', 'REFUNDED'))
    );
END;
GO
