-- ============================================================================
-- V14: Clean Baseline Seed Data for Hospital Management System
-- ============================================================================
-- Seeds:
--   1. Roles: ADMIN, DOCTOR, CASHIER, DEPARTMENT_MANAGER, PATIENT
--   2. Shifts: Morning (07:30-11:30) and Afternoon (13:00-17:00)
--   3. Departments: 8 clinical departments (image_url = NULL)
--   4. Rooms: 80 rooms (10 per department, distributed across floors 1-8)
--   5. Staff Accounts (@hospital.com, avatar = NULL):
--        - 1 Admin (admin@hospital.com)
--        - 2 Cashiers (cashier01..02@hospital.com)
--        - 8 Department Managers (1 per department)
--        - 240 Doctors (30 per department)
--   6. Patients: 50 patients (patient01..50@hospital.com, avatar = NULL)
--
-- Intentionally NOT seeded:
--   - Doctor schedules / shift assignments (managed later via UI)
--   - Appointments, Medical Records, Invoices, Payments
--
-- Default credentials for all @hospital.com accounts:
--   - Password: Demo@123
--   - Demo OTP: 123456 (when app.auth.demo-otp.enabled=true)
--
-- Idempotent: safe to run on a fresh database or re-verify without duplicates.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
GO

DECLARE @now     DATETIME2    = SYSDATETIME();
-- BCrypt hash (10 rounds) for "Demo@123"
DECLARE @demoPwd VARCHAR(255) = '$2a$10$6vxG8iqzAskeen81bTIVZ.2SGJXPe0sXLMJRqF0hgF2HQg7lWvyVa';

-- ============================================================================
-- 1. ROLES (ADMIN, DOCTOR, CASHIER, DEPARTMENT_MANAGER, PATIENT)
-- ============================================================================
DECLARE @seedRoles TABLE (
    role_name   VARCHAR(100)  NOT NULL,
    description NVARCHAR(255) NOT NULL
);

INSERT INTO @seedRoles (role_name, description)
VALUES
    ('ADMIN',              N'Hospital system administrator with full access'),
    ('DOCTOR',             N'Medical doctor providing consultations and treatments'),
    ('CASHIER',            N'Billing and payment cashier'),
    ('DEPARTMENT_MANAGER', N'Department head managing doctors, rooms, and schedules'),
    ('PATIENT',            N'Registered hospital patient');

INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
SELECT NEWID(), sr.role_name, sr.description, @now, @now
FROM @seedRoles sr
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.roles r WHERE r.role_name = sr.role_name
);

DECLARE @roleAdminId   UNIQUEIDENTIFIER = (SELECT role_id FROM dbo.roles WHERE role_name = 'ADMIN');
DECLARE @roleDoctorId  UNIQUEIDENTIFIER = (SELECT role_id FROM dbo.roles WHERE role_name = 'DOCTOR');
DECLARE @roleCashierId UNIQUEIDENTIFIER = (SELECT role_id FROM dbo.roles WHERE role_name = 'CASHIER');
DECLARE @roleManagerId UNIQUEIDENTIFIER = (SELECT role_id FROM dbo.roles WHERE role_name = 'DEPARTMENT_MANAGER');
DECLARE @rolePatientId UNIQUEIDENTIFIER = (SELECT role_id FROM dbo.roles WHERE role_name = 'PATIENT');

-- ============================================================================
-- 2. SHIFTS (Morning 07:30-11:30 & Afternoon 13:00-17:00)
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE shift_code = 'MORNING_SHIFT')
BEGIN
    INSERT INTO dbo.shifts (
        shift_id, shift_code, shift_name, start_time, end_time,
        duration_minutes, [type], overnight, active
    )
    VALUES (
        NEWID(), 'MORNING_SHIFT', N'Morning Shift', '07:30:00', '11:30:00',
        240, 'MORNING', 0, 1
    );
END;

IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE shift_code = 'AFTERNOON_SHIFT')
BEGIN
    INSERT INTO dbo.shifts (
        shift_id, shift_code, shift_name, start_time, end_time,
        duration_minutes, [type], overnight, active
    )
    VALUES (
        NEWID(), 'AFTERNOON_SHIFT', N'Afternoon Shift', '13:00:00', '17:00:00',
        240, 'AFTERNOON', 0, 1
    );
END;

-- ============================================================================
-- 3. DEPARTMENTS (8 Departments, image_url = NULL)
-- ============================================================================
DECLARE @seedDepts TABLE (
    dept_idx        INT           NOT NULL PRIMARY KEY,
    dept_code       VARCHAR(10)   NOT NULL,
    email_slug      VARCHAR(30)   NOT NULL,
    department_name NVARCHAR(255) NOT NULL,
    description     NVARCHAR(255) NOT NULL,
    specialty_label NVARCHAR(255) NOT NULL,
    floor_num       INT           NOT NULL,
    manager_name    NVARCHAR(255) NOT NULL,
    manager_gender  VARCHAR(20)   NOT NULL
);

INSERT INTO @seedDepts (
    dept_idx, dept_code, email_slug, department_name, description,
    specialty_label, floor_num, manager_name, manager_gender
)
VALUES
    (1, 'CARD', 'cardio',  N'Cardiology',              N'Diagnosis and treatment of cardiovascular diseases',                  N'Cardiology',              1, N'Tran Thanh Tung',   'MALE'),
    (2, 'GENM', 'general', N'General Medicine',        N'Primary care and internal medicine consultations',                    N'Internal Medicine',       2, N'Le Thi Mai Huong',  'FEMALE'),
    (3, 'PEDI', 'pedia',   N'Pediatrics',              N'Comprehensive healthcare for infants, children, and adolescents',     N'Pediatrics',              3, N'Pham Quoc Bao',     'MALE'),
    (4, 'ORTH', 'ortho',   N'Orthopedics',             N'Musculoskeletal, bone, joint, and spine care',                        N'Orthopedic Surgery',      4, N'Hoang Ngoc Lan',    'FEMALE'),
    (5, 'NEUR', 'neuro',   N'Neurology',               N'Evaluation and treatment of nervous system disorders',                N'Neurology',               5, N'Nguyen Duc Minh',   'MALE'),
    (6, 'DERM', 'derma',   N'Dermatology',             N'Clinical dermatology and skin disorder treatments',                   N'Dermatology',             6, N'Vo Thi Kim Chi',    'FEMALE'),
    (7, 'OBGY', 'obgyn',   N'Obstetrics & Gynecology', N'Maternal care, obstetrics, and women reproductive health',            N'Obstetrics & Gynecology', 7, N'Bui Thi Thu Ha',    'FEMALE'),
    (8, 'OPHT', 'ophth',   N'Ophthalmology',           N'Eye examinations, vision care, and ophthalmic procedures',            N'Ophthalmology',           8, N'Dang Hoang Nam',    'MALE');

INSERT INTO dbo.departments (
    department_id, department_name, description, [status], image_url, created_at, updated_at
)
SELECT NEWID(), sd.department_name, sd.description, 'ACTIVE', NULL, @now, @now
FROM @seedDepts sd
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.departments d WHERE d.department_name = sd.department_name
);

-- Map each seeded department to its actual department_id
DECLARE @deptMap TABLE (
    dept_idx        INT              NOT NULL PRIMARY KEY,
    department_id   UNIQUEIDENTIFIER NOT NULL,
    dept_code       VARCHAR(10)      NOT NULL,
    email_slug      VARCHAR(30)      NOT NULL,
    department_name NVARCHAR(255)    NOT NULL,
    specialty_label NVARCHAR(255)    NOT NULL,
    floor_num       INT              NOT NULL,
    manager_name    NVARCHAR(255)    NOT NULL,
    manager_gender  VARCHAR(20)      NOT NULL
);

INSERT INTO @deptMap (
    dept_idx, department_id, dept_code, email_slug, department_name,
    specialty_label, floor_num, manager_name, manager_gender
)
SELECT
    sd.dept_idx,
    d.department_id,
    sd.dept_code,
    sd.email_slug,
    sd.department_name,
    sd.specialty_label,
    sd.floor_num,
    sd.manager_name,
    sd.manager_gender
FROM @seedDepts sd
JOIN dbo.departments d ON d.department_name = sd.department_name;

-- ============================================================================
-- 4. ROOMS (80 Rooms = 10 Rooms per Department across Floors 1-8)
-- ============================================================================
DECLARE @roomTemplates TABLE (
    slot_num    INT          NOT NULL PRIMARY KEY,
    room_type   VARCHAR(50)  NOT NULL,
    type_label  NVARCHAR(50) NOT NULL,
    capacity    INT          NOT NULL
);

INSERT INTO @roomTemplates (slot_num, room_type, type_label, capacity)
VALUES
    (1,  'CONSULTATION', N'Consultation Room', 2),
    (2,  'CONSULTATION', N'Consultation Room', 2),
    (3,  'CONSULTATION', N'Consultation Room', 2),
    (4,  'CONSULTATION', N'Consultation Room', 2),
    (5,  'CONSULTATION', N'Consultation Room', 2),
    (6,  'CONSULTATION', N'Consultation Room', 2),
    (7,  'TREATMENT',    N'Treatment Room',    4),
    (8,  'TREATMENT',    N'Treatment Room',    4),
    (9,  'LAB',          N'Diagnostic Lab',    3),
    (10, 'SURGERY',      N'Procedure Room',    2);

INSERT INTO dbo.rooms (
    room_id, room_name, room_number, floor, department_id,
    room_type, [status], capacity, created_at, updated_at
)
SELECT
    NEWID(),
    dm.department_name + N' - ' + rt.type_label + N' ' + RIGHT('0' + CAST(rt.slot_num AS VARCHAR(2)), 2),
    dm.dept_code + '-' + CAST(dm.floor_num AS VARCHAR(2)) + RIGHT('0' + CAST(rt.slot_num AS VARCHAR(2)), 2),
    N'Floor ' + CAST(dm.floor_num AS NVARCHAR(2)),
    dm.department_id,
    rt.room_type,
    'ACTIVE',
    rt.capacity,
    @now,
    @now
FROM @deptMap dm
CROSS JOIN @roomTemplates rt
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.rooms r
    WHERE r.room_number = dm.dept_code + '-' + CAST(dm.floor_num AS VARCHAR(2)) + RIGHT('0' + CAST(rt.slot_num AS VARCHAR(2)), 2)
);

-- ============================================================================
-- 5. ADMIN ACCOUNT (1 Admin, avatar = NULL)
-- ============================================================================
DECLARE @adminEmail VARCHAR(255) = 'admin@hospital.com';
DECLARE @adminId UNIQUEIDENTIFIER = (SELECT user_id FROM dbo.users WHERE email = @adminEmail);

IF @adminId IS NULL
BEGIN
    SET @adminId = NEWID();
    INSERT INTO dbo.users (
        user_id, full_name, email, phone, password, date_of_birth,
        gender, address, avatar, [status], created_at, updated_at
    )
    VALUES (
        @adminId, N'Nguyen Minh Quan', @adminEmail, '0900000001', @demoPwd,
        '1985-03-15', 'MALE', N'District 1, Ho Chi Minh City', NULL, 'ACTIVE', @now, @now
    );
END;

IF NOT EXISTS (SELECT 1 FROM dbo.user_roles WHERE user_id = @adminId AND role_id = @roleAdminId)
    INSERT INTO dbo.user_roles (user_id, role_id) VALUES (@adminId, @roleAdminId);

IF NOT EXISTS (SELECT 1 FROM dbo.admins WHERE user_id = @adminId)
    INSERT INTO dbo.admins (user_id) VALUES (@adminId);

-- ============================================================================
-- 6. CASHIER ACCOUNTS (2 Cashiers, avatar = NULL)
-- ============================================================================
DECLARE @seedCashiers TABLE (
    idx           INT           NOT NULL PRIMARY KEY,
    full_name     NVARCHAR(255) NOT NULL,
    email         VARCHAR(255)  NOT NULL,
    phone         VARCHAR(20)   NOT NULL,
    gender        VARCHAR(20)   NOT NULL,
    dob           DATE          NOT NULL,
    employee_code VARCHAR(50)   NOT NULL
);

INSERT INTO @seedCashiers (idx, full_name, email, phone, gender, dob, employee_code)
VALUES
    (1, N'Nguyen Thi Ngoc Anh', 'cashier01@hospital.com', '0900000101', 'FEMALE', '1994-06-12', 'CSH-001'),
    (2, N'Tran Van Hung',       'cashier02@hospital.com', '0900000102', 'MALE',   '1992-11-24', 'CSH-002');

INSERT INTO dbo.users (
    user_id, full_name, email, phone, password, date_of_birth,
    gender, address, avatar, [status], created_at, updated_at
)
SELECT
    NEWID(), sc.full_name, sc.email, sc.phone, @demoPwd, sc.dob,
    sc.gender, N'District 3, Ho Chi Minh City', NULL, 'ACTIVE', @now, @now
FROM @seedCashiers sc
WHERE NOT EXISTS (SELECT 1 FROM dbo.users u WHERE u.email = sc.email);

INSERT INTO dbo.user_roles (user_id, role_id)
SELECT u.user_id, @roleCashierId
FROM @seedCashiers sc
JOIN dbo.users u ON u.email = sc.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.user_roles ur WHERE ur.user_id = u.user_id AND ur.role_id = @roleCashierId
);

INSERT INTO dbo.cashiers (user_id, employee_code)
SELECT u.user_id, sc.employee_code
FROM @seedCashiers sc
JOIN dbo.users u ON u.email = sc.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.cashiers c WHERE c.user_id = u.user_id
);

-- ============================================================================
-- 7. DEPARTMENT MANAGERS (1 per Department = 8 Managers, avatar = NULL)
-- ============================================================================
INSERT INTO dbo.users (
    user_id, full_name, email, phone, password, date_of_birth,
    gender, address, avatar, [status], created_at, updated_at
)
SELECT
    NEWID(),
    dm.manager_name,
    'manager.' + dm.email_slug + '@hospital.com',
    '09000002' + RIGHT('0' + CAST(dm.dept_idx AS VARCHAR(2)), 2),
    @demoPwd,
    DATEADD(YEAR, -(35 + dm.dept_idx), '2026-01-15'),
    dm.manager_gender,
    N'District ' + CAST(dm.dept_idx AS NVARCHAR(2)) + N', Ho Chi Minh City',
    NULL,
    'ACTIVE',
    @now,
    @now
FROM @deptMap dm
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.users u WHERE u.email = 'manager.' + dm.email_slug + '@hospital.com'
);

INSERT INTO dbo.user_roles (user_id, role_id)
SELECT u.user_id, @roleManagerId
FROM @deptMap dm
JOIN dbo.users u ON u.email = 'manager.' + dm.email_slug + '@hospital.com'
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.user_roles ur WHERE ur.user_id = u.user_id AND ur.role_id = @roleManagerId
);

INSERT INTO dbo.department_managers (user_id, department_id, employee_code)
SELECT
    u.user_id,
    dm.department_id,
    'DM-' + dm.dept_code + '-' + RIGHT('0' + CAST(dm.dept_idx AS VARCHAR(2)), 2)
FROM @deptMap dm
JOIN dbo.users u ON u.email = 'manager.' + dm.email_slug + '@hospital.com'
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.department_managers m WHERE m.user_id = u.user_id
);

-- ============================================================================
-- NAME POOLS FOR DOCTORS (240) AND PATIENTS (50)
-- ============================================================================
DECLARE @lastNames TABLE (idx INT NOT NULL PRIMARY KEY, val NVARCHAR(50) NOT NULL);
INSERT INTO @lastNames (idx, val) VALUES
    (0, N'Nguyen'), (1, N'Tran'), (2, N'Le'),    (3, N'Pham'),  (4, N'Hoang'),
    (5, N'Huynh'),  (6, N'Phan'), (7, N'Vu'),    (8, N'Vo'),    (9, N'Dang'),
    (10, N'Bui'),   (11, N'Do'),  (12, N'Ho'),   (13, N'Ngo'),  (14, N'Duong');

DECLARE @maleMiddles TABLE (idx INT NOT NULL PRIMARY KEY, val NVARCHAR(50) NOT NULL);
INSERT INTO @maleMiddles (idx, val) VALUES
    (0, N'Van'), (1, N'Quoc'), (2, N'Minh'), (3, N'Duc'), (4, N'Hoang'),
    (5, N'Thanh'), (6, N'Gia'), (7, N'Tuan');

DECLARE @femaleMiddles TABLE (idx INT NOT NULL PRIMARY KEY, val NVARCHAR(50) NOT NULL);
INSERT INTO @femaleMiddles (idx, val) VALUES
    (0, N'Thi'), (1, N'Ngoc'), (2, N'Thu'), (3, N'Phuong'), (4, N'Thanh'),
    (5, N'Khanh'), (6, N'Kim'), (7, N'Thuy');

DECLARE @maleFirsts TABLE (idx INT NOT NULL PRIMARY KEY, val NVARCHAR(50) NOT NULL);
INSERT INTO @maleFirsts (idx, val) VALUES
    (0, N'An'),    (1, N'Binh'),  (2, N'Cuong'), (3, N'Dung'),  (4, N'Huy'),
    (5, N'Khang'), (6, N'Khoa'),  (7, N'Long'),  (8, N'Nam'),   (9, N'Phat'),
    (10, N'Quan'), (11, N'Son'),  (12, N'Tai'),  (13, N'Thinh'), (14, N'Viet');

DECLARE @femaleFirsts TABLE (idx INT NOT NULL PRIMARY KEY, val NVARCHAR(50) NOT NULL);
INSERT INTO @femaleFirsts (idx, val) VALUES
    (0, N'Anh'),   (1, N'Chau'),  (2, N'Duyen'), (3, N'Ha'),    (4, N'Han'),
    (5, N'Huong'), (6, N'Lan'),   (7, N'Linh'),  (8, N'Mai'),   (9, N'My'),
    (10, N'Ngan'), (11, N'Nhi'),  (12, N'Phuong'), (13, N'Thao'), (14, N'Trang');

-- Tally table 1..50
DECLARE @nums TABLE (n INT NOT NULL PRIMARY KEY);
DECLARE @i INT = 1;
WHILE @i <= 50
BEGIN
    INSERT INTO @nums (n) VALUES (@i);
    SET @i = @i + 1;
END;

-- ============================================================================
-- 8. DOCTORS (30 per Department x 8 Departments = 240 Doctors)
--    Email: doctor.<dept_slug>01..30@hospital.com, avatar = NULL
-- ============================================================================
DECLARE @seedDoctors TABLE (
    seq_no          INT              NOT NULL PRIMARY KEY,
    department_id   UNIQUEIDENTIFIER NOT NULL,
    dept_code       VARCHAR(10)      NOT NULL,
    specialty_label NVARCHAR(255)    NOT NULL,
    full_name       NVARCHAR(255)    NOT NULL,
    email           VARCHAR(255)     NOT NULL,
    phone           VARCHAR(20)      NOT NULL,
    gender          VARCHAR(20)      NOT NULL,
    dob             DATE             NOT NULL,
    address         NVARCHAR(255)    NOT NULL,
    license_number  VARCHAR(50)      NOT NULL,
    experience_yrs  INT              NOT NULL,
    target_hours    INT              NOT NULL
);

INSERT INTO @seedDoctors (
    seq_no, department_id, dept_code, specialty_label, full_name, email, phone,
    gender, dob, address, license_number, experience_yrs, target_hours
)
SELECT
    ((dm.dept_idx - 1) * 30) + num.n AS seq_no,
    dm.department_id,
    dm.dept_code,
    dm.specialty_label,
    N'Dr. ' + ln.val + N' '
        + CASE WHEN (num.n % 2) = 1 THEN mm.val ELSE fm.val END + N' '
        + CASE WHEN (num.n % 2) = 1 THEN mf.val ELSE ff.val END,
    'doctor.' + dm.email_slug + RIGHT('0' + CAST(num.n AS VARCHAR(2)), 2) + '@hospital.com',
    '0911' + RIGHT('000000' + CAST(((dm.dept_idx - 1) * 30) + num.n AS VARCHAR(6)), 6),
    CASE WHEN (num.n % 2) = 1 THEN 'MALE' ELSE 'FEMALE' END,
    DATEADD(DAY, (((dm.dept_idx * 31) + (num.n * 17)) % 365), DATEADD(YEAR, -(28 + (num.n % 22)), '2026-01-01')),
    N'District ' + CAST(((dm.dept_idx + num.n) % 12) + 1 AS NVARCHAR(2)) + N', Ho Chi Minh City',
    'LIC-' + dm.dept_code + '-' + RIGHT('000' + CAST(num.n AS VARCHAR(3)), 3),
    2 + ((num.n * 3 + dm.dept_idx) % 19),
    160
FROM @deptMap dm
CROSS JOIN @nums num
JOIN @lastNames     ln ON ln.idx = (((dm.dept_idx - 1) * 30 + num.n) % 15)
JOIN @maleMiddles   mm ON mm.idx = (((dm.dept_idx * 5) + num.n) % 8)
JOIN @femaleMiddles fm ON fm.idx = (((dm.dept_idx * 3) + num.n) % 8)
JOIN @maleFirsts    mf ON mf.idx = (((dm.dept_idx * 7) + num.n) % 15)
JOIN @femaleFirsts  ff ON ff.idx = (((dm.dept_idx * 4) + num.n) % 15)
WHERE num.n <= 30;

INSERT INTO dbo.users (
    user_id, full_name, email, phone, password, date_of_birth,
    gender, address, avatar, [status], created_at, updated_at
)
SELECT
    NEWID(), sd.full_name, sd.email, sd.phone, @demoPwd, sd.dob,
    sd.gender, sd.address, NULL, 'ACTIVE', @now, @now
FROM @seedDoctors sd
WHERE NOT EXISTS (SELECT 1 FROM dbo.users u WHERE u.email = sd.email);

INSERT INTO dbo.user_roles (user_id, role_id)
SELECT u.user_id, @roleDoctorId
FROM @seedDoctors sd
JOIN dbo.users u ON u.email = sd.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.user_roles ur WHERE ur.user_id = u.user_id AND ur.role_id = @roleDoctorId
);

INSERT INTO dbo.doctors (
    user_id, specialty, license_number, experience_years,
    monthly_target_hours, [status], department_id
)
SELECT
    u.user_id,
    sd.specialty_label,
    sd.license_number,
    sd.experience_yrs,
    sd.target_hours,
    'AVAILABLE',
    sd.department_id
FROM @seedDoctors sd
JOIN dbo.users u ON u.email = sd.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.doctors d WHERE d.user_id = u.user_id
);

-- ============================================================================
-- 9. PATIENTS (50 Patients)
--    Email: patient01..50@hospital.com, avatar = NULL
-- ============================================================================
DECLARE @seedPatients TABLE (
    seq_no      INT           NOT NULL PRIMARY KEY,
    full_name   NVARCHAR(255) NOT NULL,
    email       VARCHAR(255)  NOT NULL,
    phone       VARCHAR(20)   NOT NULL,
    gender      VARCHAR(20)   NOT NULL,
    dob         DATE          NOT NULL,
    address     NVARCHAR(255) NOT NULL,
    citizen_id  VARCHAR(255)  NOT NULL,
    blood_sugar FLOAT         NULL,
    weight      FLOAT         NULL,
    temperature FLOAT         NULL
);

INSERT INTO @seedPatients (
    seq_no, full_name, email, phone, gender, dob, address,
    citizen_id, blood_sugar, weight, temperature
)
SELECT
    num.n,
    ln.val + N' '
        + CASE WHEN (num.n % 2) = 1 THEN mm.val ELSE fm.val END + N' '
        + CASE WHEN (num.n % 2) = 1 THEN mf.val ELSE ff.val END,
    'patient' + RIGHT('0' + CAST(num.n AS VARCHAR(2)), 2) + '@hospital.com',
    '0922' + RIGHT('000000' + CAST(num.n AS VARCHAR(6)), 6),
    CASE WHEN (num.n % 2) = 1 THEN 'MALE' ELSE 'FEMALE' END,
    DATEADD(DAY, (num.n * 23) % 365, DATEADD(YEAR, -(18 + (num.n % 47)), '2026-01-01')),
    N'Ward ' + CAST((num.n % 15) + 1 AS NVARCHAR(2)) + N', District ' + CAST((num.n % 12) + 1 AS NVARCHAR(2)) + N', Ho Chi Minh City',
    '079090' + RIGHT('000000' + CAST(num.n AS VARCHAR(6)), 6),
    ROUND(4.8 + ((num.n % 15) * 0.1), 1),
    ROUND(48.0 + ((num.n * 3) % 32), 1),
    ROUND(36.4 + ((num.n % 6) * 0.1), 1)
FROM @nums num
JOIN @lastNames     ln ON ln.idx = ((num.n * 2 + 3) % 15)
JOIN @maleMiddles   mm ON mm.idx = ((num.n * 3) % 8)
JOIN @femaleMiddles fm ON fm.idx = ((num.n * 5) % 8)
JOIN @maleFirsts    mf ON mf.idx = ((num.n * 4 + 1) % 15)
JOIN @femaleFirsts  ff ON ff.idx = ((num.n * 7 + 2) % 15)
WHERE num.n <= 50;

INSERT INTO dbo.users (
    user_id, full_name, email, phone, password, date_of_birth,
    gender, address, avatar, [status], created_at, updated_at
)
SELECT
    NEWID(), sp.full_name, sp.email, sp.phone, @demoPwd, sp.dob,
    sp.gender, sp.address, NULL, 'ACTIVE', @now, @now
FROM @seedPatients sp
WHERE NOT EXISTS (SELECT 1 FROM dbo.users u WHERE u.email = sp.email);

INSERT INTO dbo.user_roles (user_id, role_id)
SELECT u.user_id, @rolePatientId
FROM @seedPatients sp
JOIN dbo.users u ON u.email = sp.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.user_roles ur WHERE ur.user_id = u.user_id AND ur.role_id = @rolePatientId
);

INSERT INTO dbo.patients (
    user_id, citizen_id, blood_sugar, blood_type, weight, temperature, [status]
)
SELECT
    u.user_id,
    sp.citizen_id,
    sp.blood_sugar,
    NULL,
    sp.weight,
    sp.temperature,
    'VERIFIED'
FROM @seedPatients sp
JOIN dbo.users u ON u.email = sp.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.patients p WHERE p.user_id = u.user_id
);
GO
