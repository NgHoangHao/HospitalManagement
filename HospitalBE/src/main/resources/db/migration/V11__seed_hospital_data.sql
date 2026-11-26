-- ============================================================================
-- V11: Full-System Idempotent Seed Migration (All 5 Portals & 30 Tables)
-- ============================================================================
-- Populates reference catalogs, @hospital.com role accounts, non-Sunday shift
-- schedules, 15-minute-aligned appointments, medical records (appointment +
-- walk-in), diagnostic service requests, verified/completed lab results,
-- prescriptions, invoices, payments, and doctor-patient chat history.
--
-- 100% Idempotent & Safe on Existing V9 DBs:
--   * Resolves every parent entity by natural key before referencing its UUID.
--   * Reuses existing active shifts per ShiftType (e.g. MORING_SHIFT / AFTERNOON_SHIFT).
--   * Never alters passwords or rows of real non-@hospital.com user accounts.
--   * Default password for seeded @hospital.com accounts: Demo@123 (OTP: 123456).
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
GO

DECLARE @now        DATETIME2    = SYSDATETIME();
DECLARE @today      DATE         = CAST(@now AS DATE);
DECLARE @yearStr    VARCHAR(4)   = CAST(YEAR(@today) AS VARCHAR(4));
-- BCrypt hash (10 rounds) for "Demo@123"
DECLARE @demoPwd    VARCHAR(100) = '$2a$10$6vxG8iqzAskeen81bTIVZ.2SGJXPe0sXLMJRqF0hgF2HQg7lWvyVa';

-- Compute 7 distinct non-Sunday dates around @today (1900-01-07 is a Sunday regardless of @@DATEFIRST)
DECLARE @dToday DATE = CASE WHEN ((DATEDIFF(DAY, '19000107', @today) % 7) + 7) % 7 = 0
                            THEN DATEADD(DAY, 1, @today) ELSE @today END;
DECLARE @dNext1 DATE = DATEADD(DAY, 1, @dToday);
IF ((DATEDIFF(DAY, '19000107', @dNext1) % 7) + 7) % 7 = 0 SET @dNext1 = DATEADD(DAY, 1, @dNext1);
DECLARE @dNext2 DATE = DATEADD(DAY, 1, @dNext1);
IF ((DATEDIFF(DAY, '19000107', @dNext2) % 7) + 7) % 7 = 0 SET @dNext2 = DATEADD(DAY, 1, @dNext2);
DECLARE @dNext3 DATE = DATEADD(DAY, 1, @dNext2);
IF ((DATEDIFF(DAY, '19000107', @dNext3) % 7) + 7) % 7 = 0 SET @dNext3 = DATEADD(DAY, 1, @dNext3);

DECLARE @dPast1 DATE = DATEADD(DAY, -1, @dToday);
IF ((DATEDIFF(DAY, '19000107', @dPast1) % 7) + 7) % 7 = 0 SET @dPast1 = DATEADD(DAY, -1, @dPast1);
DECLARE @dPast2 DATE = DATEADD(DAY, -1, @dPast1);
IF ((DATEDIFF(DAY, '19000107', @dPast2) % 7) + 7) % 7 = 0 SET @dPast2 = DATEADD(DAY, -1, @dPast2);
DECLARE @dPast3 DATE = DATEADD(DAY, -1, @dPast2);
IF ((DATEDIFF(DAY, '19000107', @dPast3) % 7) + 7) % 7 = 0 SET @dPast3 = DATEADD(DAY, -1, @dPast3);

-- ============================================================================
-- 1. ROLES (5 exact RBAC role names)
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'ADMIN')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'ADMIN', N'System administrator', @now, @now);
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'DEPARTMENT_MANAGER')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'DEPARTMENT_MANAGER', N'Hospital department manager', @now, @now);
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'DOCTOR')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'DOCTOR', N'Attending physician', @now, @now);
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'CASHIER')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'CASHIER', N'Billing and counter cashier', @now, @now);
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'PATIENT')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'PATIENT', N'Registered hospital patient', @now, @now);

DECLARE @roleAdmin   UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'ADMIN');
DECLARE @roleManager UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'DEPARTMENT_MANAGER');
DECLARE @roleDoctor  UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'DOCTOR');
DECLARE @roleCashier UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'CASHIER');
DECLARE @rolePatient UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'PATIENT');

-- ============================================================================
-- 2. DEPARTMENTS (8 canonical hospital departments)
-- ============================================================================
DECLARE @deptSeed TABLE (name NVARCHAR(255), descr NVARCHAR(255));
INSERT INTO @deptSeed (name, descr) VALUES
 (N'Cardiology',       N'Cardiovascular diagnostics, interventional care, and heart rhythm management.'),
 (N'General Medicine', N'Routine check-ups, acute illnesses, and chronic internal disease management.'),
 (N'Pediatrics',       N'Dedicated outpatient and inpatient care for infants, children, and adolescents.'),
 (N'Orthopedics',      N'Bone, joint, ligament, trauma, and post-operative musculoskeletal rehabilitation.'),
 (N'Dermatology',      N'Medical and procedural skin, allergy, and dermatological care.'),
 (N'Neurology',        N'Brain, peripheral nerve, stroke follow-up, and spinal disorder management.'),
 (N'Radiology',        N'X-ray, ultrasound, CT, and MRI diagnostic imaging supporting all departments.'),
 (N'Maternity Care',   N'Prenatal monitoring, obstetrics, delivery, and postnatal maternal-fetal care.');

INSERT INTO dbo.departments (department_id, department_name, description, status, image_url, created_at, updated_at)
SELECT NEWID(), s.name, s.descr, 'ACTIVE', NULL, @now, @now
FROM @deptSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.departments d WHERE d.department_name = s.name);

DECLARE @deptCardio  UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Cardiology');
DECLARE @deptGeneral UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'General Medicine');
DECLARE @deptPedia   UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Pediatrics');
DECLARE @deptOrtho   UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Orthopedics');
DECLARE @deptDerma   UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Dermatology');
DECLARE @deptNeuro   UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Neurology');
DECLARE @deptRadio   UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Radiology');
DECLARE @deptMatern  UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Maternity Care');

-- ============================================================================
-- 3. ROOMS (Consultation, Lab, Treatment, Surgery across all departments)
-- ============================================================================
DECLARE @roomSeed TABLE (
    num VARCHAR(20), name NVARCHAR(255), flr NVARCHAR(255),
    dept UNIQUEIDENTIFIER, rtype VARCHAR(50), cap INT
);
INSERT INTO @roomSeed (num, name, flr, dept, rtype, cap) VALUES
 ('C-101',  N'Cardiology Consultation Room 1',    N'3rd Floor',    @deptCardio,  'CONSULTATION', 3),
 ('C-102',  N'Cardiology Consultation Room 2',    N'3rd Floor',    @deptCardio,  'CONSULTATION', 3),
 ('C-301',  N'ECG & Cardiac Diagnostic Lab',      N'3rd Floor',    @deptCardio,  'LAB',          2),
 ('A-101',  N'Consultation Room 101',             N'1st Floor',    @deptGeneral, 'CONSULTATION', 3),
 ('GM-103', N'General Medicine Consultation 2',   N'1st Floor',    @deptGeneral, 'CONSULTATION', 3),
 ('LAB-105',N'Central Hematology & Biochem Lab',  N'1st Floor',    @deptGeneral, 'LAB',          5),
 ('P-201',  N'Pediatric Examination Room',        N'2nd Floor',    @deptPedia,   'CONSULTATION', 4),
 ('P-203',  N'Pediatric Consultation Room 2',     N'2nd Floor',    @deptPedia,   'CONSULTATION', 4),
 ('O-101',  N'Orthopedic Consultation Room',      N'1st Floor',    @deptOrtho,   'CONSULTATION', 3),
 ('O-105',  N'Orthopedic Procedure Room',         N'1st Floor',    @deptOrtho,   'TREATMENT',    3),
 ('D-101',  N'Dermatology Consultation Room',     N'2nd Floor',    @deptDerma,   'CONSULTATION', 3),
 ('N-101',  N'Neurology Consultation Room',       N'3rd Floor',    @deptNeuro,   'CONSULTATION', 3),
 ('R-001',  N'MRI & CT Imaging Lab',              N'Ground Floor', @deptRadio,   'LAB',          2),
 ('R-002',  N'Ultrasound Diagnostic Lab',         N'Ground Floor', @deptRadio,   'LAB',          3),
 ('M-101',  N'Maternity Prenatal Clinic',         N'2nd Floor',    @deptMatern,  'CONSULTATION', 3),
 ('M-210',  N'Maternity Surgical Suite',          N'2nd Floor',    @deptMatern,  'SURGERY',      4);

INSERT INTO dbo.rooms (room_id, room_name, room_number, floor, department_id, room_type, status, capacity, created_at, updated_at)
SELECT NEWID(), s.name, s.num, s.flr, s.dept, s.rtype, 'ACTIVE', s.cap, @now, @now
FROM @roomSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.rooms r WHERE r.room_number = s.num);

DECLARE @rmCardio1  UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'C-101');
DECLARE @rmCardio2  UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'C-102');
DECLARE @rmCardioLab UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'C-301');
DECLARE @rmGen2     UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'GM-103');
DECLARE @rmLabCentral UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'LAB-105');
DECLARE @rmPedia2   UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'P-203');
DECLARE @rmOrtho1   UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'O-101');
DECLARE @rmOrthoTrt UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'O-105');
DECLARE @rmDerma1   UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'D-101');
DECLARE @rmRadioLab UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'R-002');

-- ============================================================================
-- 4. SHIFTS (Reuse existing active shift per ShiftType; insert missing types)
-- ============================================================================
IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE type = 'MORNING' AND active = 1)
    INSERT INTO dbo.shifts (shift_id, shift_code, shift_name, start_time, end_time, duration_minutes, type, overnight, active)
    VALUES (NEWID(), 'SHIFT_MORNING', N'Morning Shift', '07:30:00', '11:30:00', 240, 'MORNING', 0, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE type = 'AFTERNOON' AND active = 1)
    INSERT INTO dbo.shifts (shift_id, shift_code, shift_name, start_time, end_time, duration_minutes, type, overnight, active)
    VALUES (NEWID(), 'SHIFT_AFTERNOON', N'Afternoon Shift', '13:00:00', '17:00:00', 240, 'AFTERNOON', 0, 1);

IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE type = 'NIGHT' AND active = 1)
    INSERT INTO dbo.shifts (shift_id, shift_code, shift_name, start_time, end_time, duration_minutes, type, overnight, active)
    VALUES (NEWID(), 'SHIFT_NIGHT', N'Evening On-Call Shift', '18:00:00', '22:00:00', 240, 'NIGHT', 0, 1);

DECLARE @shiftAm UNIQUEIDENTIFIER, @shiftAmStart TIME, @shiftAmDur INT;
SELECT TOP 1 @shiftAm = shift_id, @shiftAmStart = start_time, @shiftAmDur = duration_minutes
FROM dbo.shifts WHERE type = 'MORNING' AND active = 1 ORDER BY shift_code;

DECLARE @shiftPm UNIQUEIDENTIFIER, @shiftPmStart TIME, @shiftPmDur INT;
SELECT TOP 1 @shiftPm = shift_id, @shiftPmStart = start_time, @shiftPmDur = duration_minutes
FROM dbo.shifts WHERE type = 'AFTERNOON' AND active = 1 ORDER BY shift_code;

DECLARE @shiftNight UNIQUEIDENTIFIER, @shiftNightStart TIME, @shiftNightDur INT;
SELECT TOP 1 @shiftNight = shift_id, @shiftNightStart = start_time, @shiftNightDur = duration_minutes
FROM dbo.shifts WHERE type = 'NIGHT' AND active = 1 ORDER BY shift_code;

-- ============================================================================
-- 5. MEDICAL SERVICES CATALOG (16 services across all 8 departments)
-- ============================================================================
DECLARE @svcSeed TABLE (dept UNIQUEIDENTIFIER, name NVARCHAR(255), descr NVARCHAR(255), price DECIMAL(18,2));
INSERT INTO @svcSeed (dept, name, descr, price) VALUES
 (@deptCardio,  N'Cardiology Specialist Consultation', N'Comprehensive cardiovascular clinical exam and risk assessment', 250000.00),
 (@deptCardio,  N'12-Lead Resting ECG',                N'Standard 12-lead electrocardiogram recording and rhythm report', 180000.00),
 (@deptCardio,  N'Transthoracic Echocardiogram',       N'2D/Doppler cardiac ultrasound evaluating valve and chamber function', 550000.00),
 (@deptCardio,  N'Cardiac Troponin-I & Lipid Panel',   N'Quantitative serum troponin and full fasting lipid profile', 380000.00),
 (@deptGeneral, N'General Internal Consultation',      N'General adult medical examination and care plan', 150000.00),
 (@deptGeneral, N'Complete Blood Count (CBC)',         N'Automated 18-parameter hematology blood panel', 120000.00),
 (@deptGeneral, N'Comprehensive Metabolic & HbA1c',    N'Fasting glucose, HbA1c, liver enzymes, and renal function panel', 320000.00),
 (@deptPedia,   N'Pediatric Specialist Consultation',  N'Child growth, immunization, and acute pediatric examination', 200000.00),
 (@deptPedia,   N'Rapid Respiratory Viral Panel',      N'Nasopharyngeal swab antigen test for RSV and Influenza A/B', 280000.00),
 (@deptOrtho,   N'Orthopedic & Trauma Consultation',   N'Musculoskeletal joint, spine, and sports injury evaluation', 220000.00),
 (@deptOrtho,   N'Therapeutic Ultrasound & Rehab',     N'Targeted joint mobilization and ultrasound physiotherapy session', 300000.00),
 (@deptDerma,   N'Dermatology Clinical Consultation',  N'Digital dermoscopy and clinical skin condition assessment', 200000.00),
 (@deptDerma,   N'Skin Allergy Patch Panel',           N'Standard contact allergen sensitivity screening', 420000.00),
 (@deptNeuro,   N'Neurology Specialist Consultation',  N'Cranial nerve, headache, and neuromuscular examination', 260000.00),
 (@deptRadio,   N'Abdominal & Pelvic Ultrasound',      N'High-resolution B-mode diagnostic abdominal ultrasound', 350000.00),
 (@deptMatern,  N'Prenatal Obstetrics Checkup',        N'Antenatal maternal checkup with fetal heart monitoring', 280000.00);

INSERT INTO dbo.services (service_id, department_id, service_name, description, price, is_active, created_at, updated_at)
SELECT NEWID(), s.dept, s.name, s.descr, s.price, 1, @now, @now
FROM @svcSeed s
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.services existing
    WHERE existing.service_name = s.name AND existing.department_id = s.dept
);

DECLARE @svcCardioConsult UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Cardiology Specialist Consultation');
DECLARE @svcEcg           UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'12-Lead Resting ECG');
DECLARE @svcEcho          UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Transthoracic Echocardiogram');
DECLARE @svcLipid         UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Cardiac Troponin-I & Lipid Panel');
DECLARE @svcGenConsult    UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'General Internal Consultation');
DECLARE @svcCbc           UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Complete Blood Count (CBC)');
DECLARE @svcHba1c         UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Comprehensive Metabolic & HbA1c');
DECLARE @svcPediaConsult  UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Pediatric Specialist Consultation');
DECLARE @svcViral         UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Rapid Respiratory Viral Panel');
DECLARE @svcOrthoConsult  UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Orthopedic & Trauma Consultation');
DECLARE @svcOrthoRehab    UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Therapeutic Ultrasound & Rehab');
DECLARE @svcUltrasound    UNIQUEIDENTIFIER = (SELECT TOP 1 service_id FROM dbo.services WHERE service_name = N'Abdominal & Pelvic Ultrasound');

-- ============================================================================
-- 6. USERS & ROLE PROFILES (21 @hospital.com accounts across all 5 roles)
-- ============================================================================
DECLARE @userSeed TABLE (
    email VARCHAR(255), full_name NVARCHAR(255), phone VARCHAR(20),
    dob DATE, gender VARCHAR(20), addr NVARCHAR(255), role_id UNIQUEIDENTIFIER
);
INSERT INTO @userSeed (email, full_name, phone, dob, gender, addr, role_id) VALUES
 -- Admin
 ('admin@hospital.com',            N'Nguyen Minh Quan',      '0988770001', '1984-02-15', 'MALE',   N'102 Nguyen Hue, District 1, Ho Chi Minh City', @roleAdmin),
 -- Department Managers
 ('manager.cardio@hospital.com',   N'Tran Thanh Tung',       '0988770002', '1980-06-20', 'MALE',   N'45 Le Loi, District 1, Ho Chi Minh City',      @roleManager),
 ('manager.general@hospital.com',  N'Le Thi Mai Huong',      '0988770003', '1983-09-11', 'FEMALE', N'18 Vo Van Tan, District 3, Ho Chi Minh City',  @roleManager),
 ('manager.pedia@hospital.com',    N'Pham Quoc Bao',         '0988770004', '1981-12-03', 'MALE',   N'220 Dien Bien Phu, Binh Thanh, HCMC',          @roleManager),
 ('manager.ortho@hospital.com',    N'Hoang Ngoc Lan',        '0988770005', '1985-04-28', 'FEMALE', N'89 Nguyen Thi Minh Khai, District 3, HCMC',    @roleManager),
 -- Doctors
 ('doctor.cardio1@hospital.com',   N'Dr. Dang Quoc Viet',    '0988770006', '1979-03-14', 'MALE',   N'15 Pasteur, District 1, Ho Chi Minh City',     @roleDoctor),
 ('doctor.cardio2@hospital.com',   N'Dr. Vu Thi Thanh Tam',  '0988770007', '1986-08-19', 'FEMALE', N'74 Hai Ba Trung, District 1, HCMC',            @roleDoctor),
 ('doctor.general1@hospital.com',  N'Dr. Bui Hoang Nam',     '0988770008', '1982-11-25', 'MALE',   N'310 Cach Mang Thang 8, District 10, HCMC',     @roleDoctor),
 ('doctor.pedia1@hospital.com',    N'Dr. Ngo Phuong Thao',   '0988770009', '1988-05-09', 'FEMALE', N'56 Phan Xich Long, Phu Nhuan, HCMC',           @roleDoctor),
 ('doctor.ortho1@hospital.com',    N'Dr. Doan Minh Khoi',    '0988770010', '1981-01-30', 'MALE',   N'128 Nguyen Van Cu, District 5, HCMC',          @roleDoctor),
 ('doctor.derma1@hospital.com',    N'Dr. Ly Khanh Linh',     '0988770011', '1990-07-17', 'FEMALE', N'42 Tran Hung Dao, District 1, HCMC',           @roleDoctor),
 -- Cashiers
 ('cashier1@hospital.com',         N'Truong My Duyen',       '0988770012', '1994-10-08', 'FEMALE', N'95 Nguyen Dinh Chieu, District 3, HCMC',       @roleCashier),
 ('cashier2@hospital.com',         N'Phan Gia Huy',          '0988770013', '1996-02-22', 'MALE',   N'63 Le Van Sy, Phu Nhuan, Ho Chi Minh City',    @roleCashier),
 -- Patients (7 VERIFIED + 1 UNVERIFIED)
 ('patient1@hospital.com',         N'Nguyen Van An',         '0988770014', '1975-04-12', 'MALE',   N'12 Nguyen Trai, District 1, Ho Chi Minh City', @rolePatient),
 ('patient2@hospital.com',         N'Tran Thi Bich Ngoc',    '0988770015', '1989-09-23', 'FEMALE', N'88 Le Thanh Ton, District 1, Ho Chi Minh City',@rolePatient),
 ('patient3@hospital.com',         N'Le Hoang Minh',         '0988770016', '1968-11-05', 'MALE',   N'205 Nam Ky Khoi Nghia, District 3, HCMC',      @rolePatient),
 ('patient4@hospital.com',         N'Pham Thu Ha',           '0988770017', '1997-01-19', 'FEMALE', N'34 Dinh Tien Hoang, Binh Thanh, HCMC',         @rolePatient),
 ('patient5@hospital.com',         N'Vo Quoc Tuan',          '0988770018', '1983-06-30', 'MALE',   N'150 Hoang Van Thu, Tan Binh, HCMC',            @rolePatient),
 ('patient6@hospital.com',         N'Dang Ngoc Mai',         '0988770019', '2016-08-14', 'FEMALE', N'77 Cong Hoa, Tan Binh, Ho Chi Minh City',      @rolePatient),
 ('patient7@hospital.com',         N'Huynh Tan Phat',        '0988770020', '1972-12-09', 'MALE',   N'19 Ba Thang Hai, District 10, HCMC',           @rolePatient),
 ('patient8@hospital.com',         N'Do Thi Thuy Tien',      '0988770021', '2001-03-27', 'FEMALE', N'64 Xa Lo Ha Noi, Thu Duc, Ho Chi Minh City',   @rolePatient);

INSERT INTO dbo.users (user_id, full_name, email, phone, password, date_of_birth, gender, address, avatar, status, created_at, updated_at)
SELECT NEWID(), s.full_name, s.email,
       CASE WHEN EXISTS (SELECT 1 FROM dbo.users u2 WHERE u2.phone = s.phone) THEN NULL ELSE s.phone END,
       @demoPwd, s.dob, s.gender, s.addr, NULL, 'ACTIVE', @now, @now
FROM @userSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.users u WHERE u.email = s.email);

INSERT INTO dbo.user_roles (user_id, role_id)
SELECT u.user_id, s.role_id
FROM @userSeed s
JOIN dbo.users u ON u.email = s.email
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.user_roles ur WHERE ur.user_id = u.user_id AND ur.role_id = s.role_id
);

DECLARE @uAdmin      UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'admin@hospital.com');
DECLARE @uMgrCardio  UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'manager.cardio@hospital.com');
DECLARE @uMgrGeneral UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'manager.general@hospital.com');
DECLARE @uMgrPedia   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'manager.pedia@hospital.com');
DECLARE @uMgrOrtho   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'manager.ortho@hospital.com');

DECLARE @docCardio1  UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.cardio1@hospital.com');
DECLARE @docCardio2  UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.cardio2@hospital.com');
DECLARE @docGeneral1 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.general1@hospital.com');
DECLARE @docPedia1   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.pedia1@hospital.com');
DECLARE @docOrtho1   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.ortho1@hospital.com');
DECLARE @docDerma1   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.derma1@hospital.com');

DECLARE @uCashier1   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'cashier1@hospital.com');
DECLARE @uCashier2   UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'cashier2@hospital.com');

DECLARE @pat1 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient1@hospital.com');
DECLARE @pat2 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient2@hospital.com');
DECLARE @pat3 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient3@hospital.com');
DECLARE @pat4 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient4@hospital.com');
DECLARE @pat5 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient5@hospital.com');
DECLARE @pat6 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient6@hospital.com');
DECLARE @pat7 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient7@hospital.com');
DECLARE @pat8 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient8@hospital.com');

-- Role child profile tables
IF NOT EXISTS (SELECT 1 FROM dbo.admins WHERE user_id = @uAdmin)
    INSERT INTO dbo.admins (user_id) VALUES (@uAdmin);

DECLARE @mgrSeed TABLE (uid UNIQUEIDENTIFIER, dept UNIQUEIDENTIFIER, code VARCHAR(50));
INSERT INTO @mgrSeed VALUES
 (@uMgrCardio,  @deptCardio,  'DM-CARD-01'),
 (@uMgrGeneral, @deptGeneral, 'DM-GENM-02'),
 (@uMgrPedia,   @deptPedia,   'DM-PEDI-03'),
 (@uMgrOrtho,   @deptOrtho,   'DM-ORTH-04');

INSERT INTO dbo.department_managers (user_id, department_id, employee_code)
SELECT s.uid, s.dept, s.code FROM @mgrSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.department_managers dm WHERE dm.user_id = s.uid);

DECLARE @cashSeed TABLE (uid UNIQUEIDENTIFIER, code VARCHAR(50));
INSERT INTO @cashSeed VALUES (@uCashier1, 'CSH-001'), (@uCashier2, 'CSH-002');

INSERT INTO dbo.cashiers (user_id, employee_code)
SELECT s.uid, s.code FROM @cashSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.cashiers c WHERE c.user_id = s.uid);

DECLARE @docProfileSeed TABLE (
    uid UNIQUEIDENTIFIER, spec NVARCHAR(255), lic VARCHAR(50),
    exp_yrs INT, target_hrs INT, sts NVARCHAR(20), dept UNIQUEIDENTIFIER
);
INSERT INTO @docProfileSeed VALUES
 (@docCardio1,  N'Interventional Cardiology',     'LIC-SEED-2001', 15, 160, 'AVAILABLE', @deptCardio),
 (@docCardio2,  N'Clinical Electrophysiology',    'LIC-SEED-2002',  9, 160, 'AVAILABLE', @deptCardio),
 (@docGeneral1, N'Internal Medicine & Diabetes',  'LIC-SEED-2003', 12, 160, 'AVAILABLE', @deptGeneral),
 (@docPedia1,   N'Pediatric Infectious Diseases', 'LIC-SEED-2004',  8, 160, 'AVAILABLE', @deptPedia),
 (@docOrtho1,   N'Sports Trauma & Joint Surgery', 'LIC-SEED-2005', 14, 160, 'BUSY',      @deptOrtho),
 (@docDerma1,   N'Clinical Dermatology',          'LIC-SEED-2006',  7, 160, 'AVAILABLE', @deptDerma);

INSERT INTO dbo.doctors (user_id, specialty, license_number, experience_years, monthly_target_hours, status, department_id)
SELECT s.uid, s.spec, s.lic, s.exp_yrs, s.target_hrs, s.sts, s.dept
FROM @docProfileSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.doctors d WHERE d.user_id = s.uid);

DECLARE @patProfileSeed TABLE (
    uid UNIQUEIDENTIFIER, cccd VARCHAR(255), sugar FLOAT, btype FLOAT,
    wt FLOAT, temp FLOAT, sts VARCHAR(50)
);
INSERT INTO @patProfileSeed VALUES
 (@pat1, '079075990001', 5.8, 1.0, 71.5, 36.7, 'VERIFIED'),
 (@pat2, '079189990002', 5.1, 2.0, 56.0, 36.6, 'VERIFIED'),
 (@pat3, '079068990003', 7.4, 3.0, 76.2, 36.9, 'VERIFIED'),
 (@pat4, '079197990004', 4.9, 4.0, 52.4, 36.5, 'VERIFIED'),
 (@pat5, '079083990005', 6.2, 1.0, 68.0, 36.8, 'VERIFIED'),
 (@pat6, '079216990006', 4.8, 2.0, 29.5, 37.6, 'VERIFIED'),
 (@pat7, '079072990007', 6.9, 4.0, 74.0, 36.7, 'VERIFIED'),
 (@pat8, NULL,           NULL, NULL, NULL, NULL, 'UNVERIFIED');

INSERT INTO dbo.patients (user_id, citizen_id, blood_sugar, blood_type, weight, temperature, status)
SELECT s.uid, s.cccd, s.sugar, s.btype, s.wt, s.temp, s.sts
FROM @patProfileSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.patients p WHERE p.user_id = s.uid);

-- ============================================================================
-- 7. SCHEDULES (Generations, Assignments, Summaries, Violations)
-- ============================================================================
IF NOT EXISTS (
    SELECT 1 FROM dbo.schedule_generations
    WHERE year_value = YEAR(@dToday) AND month_value = MONTH(@dToday)
)
BEGIN
    INSERT INTO dbo.schedule_generations (
        id, year_value, month_value, status, started_at, completed_at,
        total_doctors, target_minutes, assigned_minutes, shortage_minutes, error_message
    )
    VALUES (
        NEWID(), YEAR(@dToday), MONTH(@dToday), 'PUBLISHED',
        DATEADD(DAY, -10, @now), DATEADD(DAY, -10, @now),
        6, 57600, 55200, 2400, NULL
    );
END;

DECLARE @genId UNIQUEIDENTIFIER = (
    SELECT TOP 1 id FROM dbo.schedule_generations
    WHERE year_value = YEAR(@dToday) AND month_value = MONTH(@dToday)
);

-- Per-doctor summaries for the seeded doctors under @genId
INSERT INTO dbo.schedule_summaries (
    id, generation_id, doctor_id, target_minutes, assigned_minutes,
    shortage_minutes, room_assigned_minutes, hospital_duty_minutes, target_fulfilled
)
SELECT NEWID(), @genId, d.uid, 9600,
       CASE WHEN d.uid IN (@docOrtho1, @docDerma1) THEN 8400 ELSE 9600 END,
       CASE WHEN d.uid IN (@docOrtho1, @docDerma1) THEN 1200 ELSE 0 END,
       7200,
       CASE WHEN d.uid IN (@docOrtho1, @docDerma1) THEN 1200 ELSE 2400 END,
       CASE WHEN d.uid IN (@docOrtho1, @docDerma1) THEN 0 ELSE 1 END
FROM @docProfileSeed d
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.schedule_summaries ss
    WHERE ss.generation_id = @genId AND ss.doctor_id = d.uid
);

-- Sample schedule violations for Admin Schedule Management UI
IF NOT EXISTS (
    SELECT 1 FROM dbo.schedule_violations
    WHERE generation_id = @genId AND doctor_id = @docOrtho1 AND type = 'TARGET_SHORTAGE'
)
    INSERT INTO dbo.schedule_violations (id, generation_id, doctor_id, work_date, type, message, minutes)
    VALUES (NEWID(), @genId, @docOrtho1, @dToday, 'TARGET_SHORTAGE',
            'Doctor assigned 1200 minutes below monthly target due to surgical theatre block.', 1200);

IF NOT EXISTS (
    SELECT 1 FROM dbo.schedule_violations
    WHERE generation_id = @genId AND doctor_id = @docDerma1 AND type = 'TARGET_SHORTAGE'
)
    INSERT INTO dbo.schedule_violations (id, generation_id, doctor_id, work_date, type, message, minutes)
    VALUES (NEWID(), @genId, @docDerma1, @dToday, 'TARGET_SHORTAGE',
            'Doctor assigned 1200 minutes below monthly target during outpatient rotation.', 1200);

-- Build non-Sunday schedule_assignments across @dPast3..@dNext3
DECLARE @assignSeed TABLE (
    doc UNIQUEIDENTIFIER, dept UNIQUEIDENTIFIER, sh UNIQUEIDENTIFIER,
    rm UNIQUEIDENTIFIER, wdate DATE, atype VARCHAR(30), wmin INT
);

DECLARE @workDates TABLE (wdate DATE);
INSERT INTO @workDates VALUES (@dPast3), (@dPast2), (@dPast1), (@dToday), (@dNext1), (@dNext2), (@dNext3);

INSERT INTO @assignSeed (doc, dept, sh, rm, wdate, atype, wmin)
SELECT @docCardio1,  @deptCardio,  @shiftAm, @rmCardio1, wd.wdate, 'ROOM_ASSIGNED', @shiftAmDur FROM @workDates wd
UNION ALL
SELECT @docCardio1,  @deptCardio,  @shiftPm, @rmCardio1, wd.wdate, 'ROOM_ASSIGNED', @shiftPmDur FROM @workDates wd
UNION ALL
SELECT @docCardio2,  @deptCardio,  @shiftAm, @rmCardio2, wd.wdate, 'ROOM_ASSIGNED', @shiftAmDur FROM @workDates wd
UNION ALL
SELECT @docGeneral1, @deptGeneral, @shiftAm, @rmGen2,    wd.wdate, 'ROOM_ASSIGNED', @shiftAmDur FROM @workDates wd
UNION ALL
SELECT @docGeneral1, @deptGeneral, @shiftPm, @rmGen2,    wd.wdate, 'ROOM_ASSIGNED', @shiftPmDur FROM @workDates wd
UNION ALL
SELECT @docPedia1,   @deptPedia,   @shiftAm, @rmPedia2,  wd.wdate, 'ROOM_ASSIGNED', @shiftAmDur FROM @workDates wd
UNION ALL
SELECT @docOrtho1,   @deptOrtho,   @shiftPm, @rmOrtho1,  wd.wdate, 'ROOM_ASSIGNED', @shiftPmDur FROM @workDates wd
UNION ALL
SELECT @docDerma1,   @deptDerma,   @shiftAm, @rmDerma1,  wd.wdate, 'ROOM_ASSIGNED', @shiftAmDur FROM @workDates wd
UNION ALL
SELECT @docCardio2,  @deptCardio,  @shiftNight, NULL,    @dToday,  'HOSPITAL_DUTY', @shiftNightDur;

INSERT INTO dbo.schedule_assignments (
    id, generation_id, doctor_id, department_id, shift_id, room_id,
    work_date, assignment_type, working_minutes, overtime, status
)
SELECT NEWID(),
       CASE WHEN YEAR(s.wdate) = YEAR(@dToday) AND MONTH(s.wdate) = MONTH(@dToday) THEN @genId ELSE NULL END,
       s.doc, s.dept, s.sh, s.rm, s.wdate, s.atype, s.wmin, 0, 'PUBLISHED'
FROM @assignSeed s
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.schedule_assignments sa
    WHERE sa.doctor_id = s.doc AND sa.work_date = s.wdate AND sa.shift_id = s.sh
)
AND (
    s.rm IS NULL OR NOT EXISTS (
        SELECT 1 FROM dbo.schedule_assignments sa2
        WHERE sa2.room_id = s.rm AND sa2.work_date = s.wdate AND sa2.shift_id = s.sh AND sa2.status <> 'CANCELLED'
    )
);

-- Resolve key schedule_assignment IDs for appointments
DECLARE @saCardioPast3Am UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docCardio1  AND work_date = @dPast3 AND shift_id = @shiftAm);
DECLARE @saGenPast2Am    UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docGeneral1 AND work_date = @dPast2 AND shift_id = @shiftAm);
DECLARE @saPediaPast2Am  UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docPedia1   AND work_date = @dPast2 AND shift_id = @shiftAm);
DECLARE @saOrthoPast1Pm  UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docOrtho1   AND work_date = @dPast1 AND shift_id = @shiftPm);
DECLARE @saCardioPast1Am UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docCardio1  AND work_date = @dPast1 AND shift_id = @shiftAm);
DECLARE @saGenPast1Pm    UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docGeneral1 AND work_date = @dPast1 AND shift_id = @shiftPm);

DECLARE @saCardioTodayAm UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docCardio1  AND work_date = @dToday AND shift_id = @shiftAm);
DECLARE @saCardioTodayPm UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docCardio1  AND work_date = @dToday AND shift_id = @shiftPm);
DECLARE @saGenTodayAm    UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docGeneral1 AND work_date = @dToday AND shift_id = @shiftAm);
DECLARE @saPediaTodayAm  UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docPedia1   AND work_date = @dToday AND shift_id = @shiftAm);

DECLARE @saCardioNext1Am UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docCardio1  AND work_date = @dNext1 AND shift_id = @shiftAm);
DECLARE @saDermaNext1Am  UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docDerma1   AND work_date = @dNext1 AND shift_id = @shiftAm);
DECLARE @saGenNext2Am    UNIQUEIDENTIFIER = (SELECT TOP 1 id FROM dbo.schedule_assignments WHERE doctor_id = @docGeneral1 AND work_date = @dNext2 AND shift_id = @shiftAm);

-- ============================================================================
-- 8. APPOINTMENTS (18 strictly 15-minute-aligned visits: CLOSED, COMPLETED, BOOKED)
-- ============================================================================
DECLARE @amOffsetSec INT = DATEDIFF(SECOND, '00:00:00', @shiftAmStart);
DECLARE @pmOffsetSec INT = DATEDIFF(SECOND, '00:00:00', @shiftPmStart);

DECLARE @apptSeed TABLE (
    idx INT PRIMARY KEY, pat UNIQUEIDENTIFIER, sched UNIQUEIDENTIFIER,
    wdate DATE, base_sec INT, slot_idx INT, qnum INT,
    sts VARCHAR(50), reason NVARCHAR(255), conf_by UNIQUEIDENTIFIER
);
INSERT INTO @apptSeed VALUES
 -- Past CLOSED visits (5)
 ( 1, @pat1, @saCardioPast3Am, @dPast3, @amOffsetSec, 0, 1, 'CLOSED',    N'Exertional chest tightness and blood pressure check',         @pat1),
 ( 2, @pat3, @saGenPast2Am,    @dPast2, @amOffsetSec, 1, 2, 'CLOSED',    N'Type 2 diabetes quarterly HbA1c and medication review',       @pat3),
 ( 3, @pat6, @saPediaPast2Am,  @dPast2, @amOffsetSec, 0, 1, 'CLOSED',    N'High fever, dry cough, and pediatric respiratory check',      @uCashier1),
 ( 4, @pat5, @saOrthoPast1Pm,  @dPast1, @pmOffsetSec, 0, 1, 'CLOSED',    N'Right rotator cuff pain after sports training',               @pat5),
 ( 5, @pat2, @saCardioPast1Am, @dPast1, @amOffsetSec, 2, 3, 'CLOSED',    N'Palpitations and follow-up resting ECG evaluation',           @uCashier1),
 -- Past & Today COMPLETED visits awaiting closure/payment (3)
 ( 6, @pat7, @saGenPast1Pm,    @dPast1, @pmOffsetSec, 1, 2, 'COMPLETED', N'Fatigue, elevated fasting glucose, and metabolic screening',  NULL),
 ( 7, @pat4, @saCardioTodayAm, @dToday, @amOffsetSec, 0, 1, 'COMPLETED', N'Post-stent cardiology checkup and lipid panel review',        NULL),
 ( 8, @pat1, @saGenTodayAm,    @dToday, @amOffsetSec, 0, 1, 'COMPLETED', N'Annual internal medicine health screening',                   NULL),
 -- Today active BOOKED doctor queues (7)
 ( 9, @pat2, @saCardioTodayAm, @dToday, @amOffsetSec, 1, 2, 'BOOKED',    N'Emergency: acute substernal chest pressure and dyspnea',      NULL),
 (10, @pat3, @saCardioTodayAm, @dToday, @amOffsetSec, 2, 3, 'BOOKED',    N'Urgent hypertension spike 175/105 mmHg this morning',         NULL),
 (11, @pat5, @saCardioTodayPm, @dToday, @pmOffsetSec, 0, 9, 'BOOKED',    N'Routine echocardiography follow-up consultation',             NULL),
 (12, @pat7, @saCardioTodayPm, @dToday, @pmOffsetSec, 1,10, 'BOOKED',    N'Medication titration for chronic atrial fibrillation',        NULL),
 (13, @pat4, @saGenTodayAm,    @dToday, @amOffsetSec, 1, 2, 'BOOKED',    N'Persistent epigastric discomfort and dyspepsia',              NULL),
 (14, @pat6, @saPediaTodayAm,  @dToday, @amOffsetSec, 1, 2, 'BOOKED',    N'Follow-up after viral bronchiolitis treatment',               NULL),
 (15, @pat5, @saGenTodayAm,    @dToday, @amOffsetSec, 2, 3, 'BOOKED',    N'Pre-employment blood panel and physical check',               NULL),
 -- Upcoming BOOKED visits on next workdays (3)
 (16, @pat1, @saCardioNext1Am, @dNext1, @amOffsetSec, 0, 1, 'BOOKED',    N'Scheduled 24h Holter ECG review with Cardiology',             NULL),
 (17, @pat2, @saDermaNext1Am,  @dNext1, @amOffsetSec, 1, 2, 'BOOKED',    N'Recurring atopic dermatitis flare-up consultation',           NULL),
 (18, @pat3, @saGenNext2Am,    @dNext2, @amOffsetSec, 0, 1, 'BOOKED',    N'Follow-up liver enzyme and renal function review',            NULL);

INSERT INTO dbo.appointments (
    appointment_id, patient_id, schedule_id, start_time, end_time,
    status, reason, created_at, updated_at, queue_number, patient_confirmed_at, confirmed_by
)
SELECT NEWID(), s.pat, s.sched,
       DATEADD(MINUTE, s.slot_idx * 15, DATEADD(SECOND, s.base_sec, CAST(s.wdate AS DATETIME2))),
       DATEADD(MINUTE, (s.slot_idx + 1) * 15, DATEADD(SECOND, s.base_sec, CAST(s.wdate AS DATETIME2))),
       s.sts, s.reason,
       DATEADD(HOUR, -12, DATEADD(SECOND, s.base_sec, CAST(s.wdate AS DATETIME2))),
       DATEADD(MINUTE, 30, DATEADD(SECOND, s.base_sec, CAST(s.wdate AS DATETIME2))),
       s.qnum,
       CASE WHEN s.sts = 'CLOSED' THEN DATEADD(MINUTE, 45, DATEADD(SECOND, s.base_sec, CAST(s.wdate AS DATETIME2))) ELSE NULL END,
       s.conf_by
FROM @apptSeed s
WHERE s.sched IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.appointments a
      WHERE a.schedule_id = s.sched
        AND a.start_time = DATEADD(MINUTE, s.slot_idx * 15, DATEADD(SECOND, s.base_sec, CAST(s.wdate AS DATETIME2)))
  );

DECLARE @appt1 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saCardioPast3Am AND queue_number = 1);
DECLARE @appt2 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saGenPast2Am    AND queue_number = 2);
DECLARE @appt3 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saPediaPast2Am  AND queue_number = 1);
DECLARE @appt4 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saOrthoPast1Pm  AND queue_number = 1);
DECLARE @appt5 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saCardioPast1Am AND queue_number = 3);
DECLARE @appt6 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saGenPast1Pm    AND queue_number = 2);
DECLARE @appt7 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saCardioTodayAm AND queue_number = 1);
DECLARE @appt8 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saGenTodayAm    AND queue_number = 1);
DECLARE @appt9 UNIQUEIDENTIFIER = (SELECT TOP 1 appointment_id FROM dbo.appointments WHERE schedule_id = @saCardioTodayAm AND queue_number = 2);

-- ============================================================================
-- 9. MEDICAL RECORDS & AUDIT HISTORY (8 visit-linked + 2 walk-in NULL appointment)
-- ============================================================================
DECLARE @mrSeed TABLE (
    code VARCHAR(30), pat UNIQUEIDENTIFIER, doc UNIQUEIDENTIFIER, appt UNIQUEIDENTIFIER,
    vdate DATETIME2, symp NVARCHAR(2000), find NVARCHAR(2000), diag NVARCHAR(1000),
    trt NVARCHAR(1000), tplan NVARCHAR(2000), notes NVARCHAR(1000), sts VARCHAR(30)
);
INSERT INTO @mrSeed VALUES
 ('MR-' + @yearStr + '-900001', @pat1, @docCardio1,  @appt1, CAST(@dPast3 AS DATETIME2),
  N'Mild exertional chest tightness when climbing stairs for 2 weeks.',
  N'BP 148/92 mmHg, HR 82 bpm regular, clear lung fields, no peripheral edema.',
  N'Essential hypertension Stage 1 with stable angina rule-out (I10)',
  N'Initiate Amlodipine 5mg daily and low-sodium DASH diet.',
  N'12-lead resting ECG and fasting lipid panel completed; re-evaluate BP in 2 weeks.',
  N'Patient counseled on home blood pressure logging twice daily.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900002', @pat3, @docGeneral1, @appt2, CAST(@dPast2 AS DATETIME2),
  N'Polyuria, mild afternoon fatigue, routine quarterly diabetes check.',
  N'BP 132/84 mmHg, BMI 25.8, foot monofilament sensation intact bilaterally.',
  N'Type 2 diabetes mellitus with suboptimal glycemic control (E11.65)',
  N'Continue Metformin 1000mg BID; add Empagliflozin 10mg once morning.',
  N'Repeat HbA1c in 12 weeks; maintain daily 30-minute brisk walking.',
  N'Reviewed hypoglycemia warning signs and hydration.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900003', @pat6, @docPedia1,   @appt3, CAST(@dPast2 AS DATETIME2),
  N'Fever up to 38.6C for 2 days, non-productive cough, mild rhinorrhea.',
  N'Temp 37.8C, SpO2 98% room air, mild pharyngeal erythema, no wheezing.',
  N'Acute viral upper respiratory tract infection (J06.9)',
  N'Weight-adjusted Paracetamol for fever >38.5C and nasal saline irrigation.',
  N'Supportive care at home; return immediately if tachypnea or persistent high fever.',
  N'Rapid RSV/Influenza panel negative; antibiotics not indicated.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900004', @pat5, @docOrtho1,   @appt4, CAST(@dPast1 AS DATETIME2),
  N'Right shoulder pain on overhead abduction after badminton match.',
  N'Positive Neer and Hawkins impingement signs; full passive ROM, strength 4+/5.',
  N'Right supraspinatus tendinopathy / subacromial impingement (M75.1)',
  N'Celecoxib 200mg daily after meals for 5 days + therapeutic ultrasound rehab.',
  N'Avoid overhead smash sports for 3 weeks; rotator cuff strengthening protocol.',
  N'First physiotherapy session completed cleanly.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900005', @pat2, @docCardio1,  @appt5, CAST(@dPast1 AS DATETIME2),
  N'Intermittent awareness of heartbeat after caffeine and late work shifts.',
  N'BP 118/74 mmHg, HR 78 bpm sinus rhythm, normal S1/S2 without murmur.',
  N'Benign premature atrial contractions exacerbated by caffeine (I49.1)',
  N'Magnesium B6 supplementation and strict caffeine reduction.',
  N'Resting ECG normal sinus rhythm; return if syncope or sustained tachycardia.',
  N'Reassured patient; sleep hygiene discussed.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900006', @pat7, @docGeneral1, @appt6, CAST(@dPast1 AS DATETIME2),
  N'Morning tiredness and borderline elevated home glucometer readings.',
  N'BP 136/86 mmHg, waist circumference 94 cm, cardiopulmonary exam unremarkable.',
  N'Impaired fasting glucose and mixed dyslipidemia (R73.01, E78.2)',
  N'Rosuvastatin 10mg nightly and structured nutrition modification.',
  N'Follow up liver transaminases and fasting lipid profile in 8 weeks.',
  N'Awaiting patient visit closure and counter payment.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900007', @pat4, @docCardio1,  @appt7, @now,
  N'Routine 6-month post-coronary checkup; asymptomatic on dual therapy.',
  N'BP 122/76 mmHg, HR 64 bpm, lungs clear, good exercise tolerance.',
  N'Stable chronic ischemic heart disease, post-stent follow-up (I25.10)',
  N'Continue Aspirin 81mg and Atorvastatin 20mg once daily.',
  N'Lipid panel verified within target LDL <1.8 mmol/L; next echo in 6 months.',
  N'Visit completed today; ready for patient closure.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900008', @pat2, @docCardio1,  @appt9, @now,
  N'Acute substernal chest pressure radiating to left shoulder for 45 minutes.',
  N'BP 152/94 mmHg, HR 96 bpm, diaphoretic; urgent ECG and troponin ordered.',
  N'Acute coronary syndrome observation / unstable angina workup (I20.0)',
  N'Sublingual nitroglycerin, continuous monitoring, STAT ECG + Troponin-I.',
  N'Hold in diagnostic queue pending cardiac enzyme verification.',
  N'Active consultation in progress (DRAFT).', 'DRAFT'),

 -- 2 Walk-in records (appointment_id = NULL) proving filtered unique index works
 ('MR-' + @yearStr + '-900009', @pat1, @docGeneral1, NULL, DATEADD(DAY, -4, @now),
  N'Walk-in seasonal allergic rhinitis and sneezing.',
  N'Pale nasal turbinates, clear lungs, afebrile.',
  N'Allergic rhinitis due to pollen/dust (J30.1)',
  N'Fexofenadine 180mg once daily for 10 days.',
  N'Avoid dust exposure; follow up PRN.',
  N'Walk-in outpatient visit without prior appointment.', 'CONFIRMED'),

 ('MR-' + @yearStr + '-900010', @pat4, @docDerma1,   NULL, DATEADD(DAY, -3, @now),
  N'Walk-in erythematous pruritic rash on forearms after new detergent.',
  N'Well-demarcated erythematous plaques on bilateral volar forearms.',
  N'Allergic contact dermatitis (L23.9)',
  N'Mometasone 0.1% cream thin layer once daily for 7 days + emollient.',
  N'Switch to hypoallergenic fragrance-free laundry detergent.',
  N'Second walk-in outpatient visit (appointment_id IS NULL).', 'CONFIRMED');

INSERT INTO dbo.medical_records (
    record_id, record_code, patient_id, doctor_id, appointment_id, visit_date,
    symptoms, clinical_findings, diagnosis, treatment, treatment_plan, notes,
    status, confirmed_at, confirmed_by, created_at, updated_at
)
SELECT NEWID(), s.code, s.pat, s.doc, s.appt, s.vdate,
       s.symp, s.find, s.diag, s.trt, s.tplan, s.notes,
       s.sts,
       CASE WHEN s.sts = 'CONFIRMED' THEN DATEADD(MINUTE, 20, s.vdate) ELSE NULL END,
       CASE WHEN s.sts = 'CONFIRMED' THEN s.doc ELSE NULL END,
       s.vdate, DATEADD(MINUTE, 20, s.vdate)
FROM @mrSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.medical_records m WHERE m.record_code = s.code);

DECLARE @rec1 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900001');
DECLARE @rec2 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900002');
DECLARE @rec3 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900003');
DECLARE @rec4 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900004');
DECLARE @rec5 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900005');
DECLARE @rec6 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900006');
DECLARE @rec7 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900007');
DECLARE @rec8 UNIQUEIDENTIFIER = (SELECT TOP 1 record_id FROM dbo.medical_records WHERE record_code = 'MR-' + @yearStr + '-900008');

INSERT INTO dbo.medical_record_history (history_id, record_id, action, actor_id, reason, snapshot_json, created_at)
SELECT NEWID(), m.record_id, 'CREATE', m.doctor_id, N'Initial clinical documentation',
       CONCAT('{"recordCode":"', m.record_code, '","status":"DRAFT"}'), m.created_at
FROM dbo.medical_records m
WHERE m.record_code LIKE 'MR-' + @yearStr + '-9000%'
  AND NOT EXISTS (
      SELECT 1 FROM dbo.medical_record_history h WHERE h.record_id = m.record_id AND h.action = 'CREATE'
  );

INSERT INTO dbo.medical_record_history (history_id, record_id, action, actor_id, reason, snapshot_json, created_at)
SELECT NEWID(), m.record_id, 'CONFIRM', m.doctor_id, N'Signed and confirmed by attending doctor',
       CONCAT('{"recordCode":"', m.record_code, '","status":"CONFIRMED"}'), ISNULL(m.confirmed_at, @now)
FROM dbo.medical_records m
WHERE m.record_code LIKE 'MR-' + @yearStr + '-9000%'
  AND m.status = 'CONFIRMED'
  AND NOT EXISTS (
      SELECT 1 FROM dbo.medical_record_history h WHERE h.record_id = m.record_id AND h.action = 'CONFIRM'
  );

-- ============================================================================
-- 10. TEST RESULTS, ITEMS & HISTORY (VERIFIED, COMPLETED, DRAFT)
-- ============================================================================
DECLARE @trSeed TABLE (
    rec UNIQUEIDENTIFIER, ttype NVARCHAR(50), tname NVARCHAR(255), tdate DATETIME2,
    res NVARCHAR(1000), unit VARCHAR(50), nrange VARCHAR(255), interp NVARCHAR(1000),
    url VARCHAR(255), sts VARCHAR(50), perf UNIQUEIDENTIFIER, ver UNIQUEIDENTIFIER
);
INSERT INTO @trSeed VALUES
 (@rec1, N'Cardiology',   N'12-Lead Resting ECG',              CAST(@dPast3 AS DATETIME2),
  N'Sinus rhythm 80 bpm, normal PR/QRS/QTc intervals, no ST-T ischemic changes.',
  'bpm', '60 - 100 bpm', N'Normal resting electrocardiogram without acute ischemia.',
  '/catalogs/results/ecg-mr-900001.pdf', 'VERIFIED', @docCardio2, @docCardio1),

 (@rec2, N'Biochemistry', N'Glycated Hemoglobin & Metabolic',  CAST(@dPast2 AS DATETIME2),
  N'HbA1c 7.8% (elevated); fasting glucose 8.1 mmol/L; eGFR 88 mL/min.',
  '%', '4.0 - 5.6 %', N'Above glycemic target <7.0%; renal function preserved.',
  '/catalogs/results/hba1c-mr-900002.pdf', 'VERIFIED', @docGeneral1, @docGeneral1),

 (@rec3, N'Microbiology', N'Rapid Respiratory Viral Panel',    CAST(@dPast2 AS DATETIME2),
  N'RSV Antigen: Negative; Influenza A/B Antigen: Negative.',
  'qualitative', 'Negative', N'No influenza or RSV detected; consistent with mild viral URI.',
  '/catalogs/results/viral-mr-900003.pdf', 'VERIFIED', @docPedia1, @docPedia1),

 (@rec6, N'Hematology',   N'Complete Blood Count (CBC)',       CAST(@dPast1 AS DATETIME2),
  N'WBC 6.8, Hgb 14.2 g/dL, Platelets 245 x10^9/L - all within normal limits.',
  'g/dL', '13.0 - 17.0 g/dL', N'Unremarkable hematology profile.',
  '/catalogs/results/cbc-mr-900006.pdf', 'COMPLETED', @docGeneral1, NULL),

 (@rec7, N'Biochemistry', N'Cardiac Troponin-I & Lipid Panel', @now,
  N'LDL-C 1.65 mmol/L, HDL-C 1.35 mmol/L, Triglycerides 1.4 mmol/L, hs-Troponin I <0.01 ng/mL.',
  'mmol/L', 'LDL < 1.8 mmol/L', N'Optimal secondary-prevention lipid control; negative troponin.',
  '/catalogs/results/lipid-mr-900007.pdf', 'VERIFIED', @docCardio2, @docCardio1),

 (@rec8, N'Cardiology',   N'STAT Troponin-I & Acute ECG',      @now,
  N'Preliminary sinus tachycardia 96 bpm; serial hs-Troponin I pending confirmation.',
  'ng/mL', '< 0.04 ng/mL', N'Draft emergency cardiac workup in progress.',
  '/catalogs/results/stat-mr-900008.pdf', 'DRAFT', @docCardio2, NULL);

INSERT INTO dbo.test_results (
    test_result_id, record_id, test_type, test_name, test_date, result, unit,
    normal_range, interpretation, test_result_url, status, performed_by,
    verified_by, verified_at, created_at, updated_at
)
SELECT NEWID(), s.rec, s.ttype, s.tname, s.tdate, s.res, s.unit,
       s.nrange, s.interp, s.url, s.sts, s.perf,
       s.ver, CASE WHEN s.sts = 'VERIFIED' THEN DATEADD(MINUTE, 15, s.tdate) ELSE NULL END,
       s.tdate, DATEADD(MINUTE, 15, s.tdate)
FROM @trSeed s
WHERE s.rec IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.test_results tr WHERE tr.record_id = s.rec AND tr.test_name = s.tname
  );

DECLARE @trEcg1   UNIQUEIDENTIFIER = (SELECT TOP 1 test_result_id FROM dbo.test_results WHERE record_id = @rec1 AND test_name = N'12-Lead Resting ECG');
DECLARE @trHba1c  UNIQUEIDENTIFIER = (SELECT TOP 1 test_result_id FROM dbo.test_results WHERE record_id = @rec2 AND test_name = N'Glycated Hemoglobin & Metabolic');
DECLARE @trViral  UNIQUEIDENTIFIER = (SELECT TOP 1 test_result_id FROM dbo.test_results WHERE record_id = @rec3 AND test_name = N'Rapid Respiratory Viral Panel');
DECLARE @trCbc    UNIQUEIDENTIFIER = (SELECT TOP 1 test_result_id FROM dbo.test_results WHERE record_id = @rec6 AND test_name = N'Complete Blood Count (CBC)');
DECLARE @trLipid  UNIQUEIDENTIFIER = (SELECT TOP 1 test_result_id FROM dbo.test_results WHERE record_id = @rec7 AND test_name = N'Cardiac Troponin-I & Lipid Panel');

DECLARE @triSeed TABLE (
    tr UNIQUEIDENTIFIER, name NVARCHAR(255), val VARCHAR(100),
    unit VARCHAR(50), refr VARCHAR(100), flag VARCHAR(20), ord INT
);
INSERT INTO @triSeed VALUES
 (@trEcg1,  N'Ventricular Rate',      '80',    'bpm',     '60 - 100',   'NORMAL', 0),
 (@trEcg1,  N'QTc Interval',          '412',   'ms',      '350 - 450',  'NORMAL', 1),
 (@trHba1c, N'HbA1c',                 '7.8',   '%',       '4.0 - 5.6',  'HIGH',   0),
 (@trHba1c, N'Fasting Glucose',       '8.1',   'mmol/L',  '3.9 - 5.5',  'HIGH',   1),
 (@trHba1c, N'Serum Creatinine',      '78',    'umol/L',  '62 - 106',   'NORMAL', 2),
 (@trHba1c, N'ALT (SGPT)',            '29',    'U/L',     '7 - 56',     'NORMAL', 3),
 (@trViral, N'Influenza A/B Antigen', 'Neg',   'qual',    'Negative',   'NORMAL', 0),
 (@trViral, N'RSV Antigen',           'Neg',   'qual',    'Negative',   'NORMAL', 1),
 (@trCbc,   N'White Blood Cells',     '6.8',   '10^9/L',  '4.0 - 10.0', 'NORMAL', 0),
 (@trCbc,   N'Hemoglobin',            '14.2',  'g/dL',    '13.0 - 17.0','NORMAL', 1),
 (@trCbc,   N'Platelets',             '245',   '10^9/L',  '150 - 400',  'NORMAL', 2),
 (@trLipid, N'LDL Cholesterol',       '1.65',  'mmol/L',  '< 1.80',     'NORMAL', 0),
 (@trLipid, N'HDL Cholesterol',       '1.35',  'mmol/L',  '> 1.00',     'NORMAL', 1),
 (@trLipid, N'Triglycerides',         '1.40',  'mmol/L',  '< 1.70',     'NORMAL', 2),
 (@trLipid, N'hs-Troponin I',         '0.006', 'ng/mL',   '< 0.040',    'NORMAL', 3);

INSERT INTO dbo.test_result_items (item_id, test_result_id, name, item_value, unit, reference_range, flag, display_order)
SELECT NEWID(), s.tr, s.name, s.val, s.unit, s.refr, s.flag, s.ord
FROM @triSeed s
WHERE s.tr IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.test_result_items i WHERE i.test_result_id = s.tr AND i.name = s.name
  );

INSERT INTO dbo.test_result_history (history_id, test_result_id, action, actor_id, reason, snapshot_json, created_at)
SELECT NEWID(), tr.test_result_id, 'CREATE', tr.performed_by, N'Lab result recorded',
       CONCAT('{"testName":"', tr.test_name, '","status":"', tr.status, '"}'), tr.created_at
FROM dbo.test_results tr
WHERE tr.record_id IN (@rec1, @rec2, @rec3, @rec6, @rec7, @rec8)
  AND NOT EXISTS (
      SELECT 1 FROM dbo.test_result_history h WHERE h.test_result_id = tr.test_result_id AND h.action = 'CREATE'
  );

INSERT INTO dbo.test_result_history (history_id, test_result_id, action, actor_id, reason, snapshot_json, created_at)
SELECT NEWID(), tr.test_result_id, 'VERIFY', tr.verified_by, N'Verified by specialist',
       CONCAT('{"testName":"', tr.test_name, '","status":"VERIFIED"}'), ISNULL(tr.verified_at, @now)
FROM dbo.test_results tr
WHERE tr.record_id IN (@rec1, @rec2, @rec3, @rec7)
  AND tr.status = 'VERIFIED'
  AND NOT EXISTS (
      SELECT 1 FROM dbo.test_result_history h WHERE h.test_result_id = tr.test_result_id AND h.action = 'VERIFY'
  );

-- ============================================================================
-- 11. SERVICE REQUESTS (ORDERED unassigned, QUEUED, IN_PROGRESS, ON_HOLD, COMPLETED)
-- ============================================================================
DECLARE @mrsSeed TABLE (
    rec UNIQUEIDENTIFIER, svc UNIQUEIDENTIFIER, price DECIMAL(18,2), sts VARCHAR(20),
    creason NVARCHAR(1000), instr NVARCHAR(1000), rm UNIQUEIDENTIFIER,
    perf UNIQUEIDENTIFIER, tr UNIQUEIDENTIFIER, hold NVARCHAR(500)
);
INSERT INTO @mrsSeed VALUES
 (@rec1, @svcEcg,        180000.00, 'COMPLETED',   N'Evaluate exertional chest tightness',      N'Standard supine 12-lead ECG',              @rmCardioLab,  @docCardio2,  @trEcg1,  NULL),
 (@rec2, @svcHba1c,      320000.00, 'COMPLETED',   N'Quarterly glycemic control check',         N'Fasting venous blood draw',                @rmLabCentral, @docGeneral1, @trHba1c, NULL),
 (@rec3, @svcViral,      280000.00, 'COMPLETED',   N'Rule out RSV and Influenza A/B',           N'Gentle pediatric nasal swab',              @rmPedia2,     @docPedia1,   @trViral, NULL),
 (@rec4, @svcOrthoRehab, 300000.00, 'COMPLETED',   N'Right supraspinatus impingement therapy',  N'15-min pulsed ultrasound + mobilization',  @rmOrthoTrt,   @docOrtho1,   NULL,     NULL),
 (@rec6, @svcCbc,        120000.00, 'COMPLETED',   N'Baseline hematology panel',                N'EDTA tube venous sample',                  @rmLabCentral, @docGeneral1, @trCbc,   NULL),
 (@rec7, @svcLipid,      380000.00, 'COMPLETED',   N'Post-stent secondary prevention check',    N'10-hour fasting serum sample',             @rmCardioLab,  @docCardio2,  @trLipid, NULL),
 -- Live active work-queue items today for Doctor/Department/Admin service queues!
 (@rec8, @svcEcg,        180000.00, 'IN_PROGRESS', N'STAT acute chest pressure evaluation',     N'Immediate bedside 12-lead ECG',            @rmCardioLab,  @docCardio2,  NULL,     NULL),
 (@rec8, @svcLipid,      380000.00, 'QUEUED',      N'Serial hs-Troponin I and lipid profile',   N'Draw STAT lithium-heparin sample',         @rmCardioLab,  NULL,         NULL,     NULL),
 (@rec8, @svcEcho,       550000.00, 'ON_HOLD',     N'Assess regional wall motion abnormality',  N'Perform after acute pain stabilizes',      @rmCardioLab,  NULL,         NULL,     N'Waiting for STAT Troponin-I stabilization before transport'),
 (@rec6, @svcUltrasound, 350000.00, 'ORDERED',     N'Screen for hepatic steatosis',             N'Fasting 6 hours prior to abdominal scan',  NULL,          NULL,         NULL,     NULL);

INSERT INTO dbo.medical_record_services (
    record_service_id, record_id, service_id, quantity, unit_price, status,
    clinical_reason, instructions, room_id, assigned_at, performed_by,
    started_at, completed_at, completion_notes, test_result_id, hold_reason, created_at, updated_at
)
SELECT NEWID(), s.rec, s.svc, 1, s.price, s.sts,
       s.creason, s.instr, s.rm,
       CASE WHEN s.rm IS NOT NULL THEN @now ELSE NULL END,
       s.perf,
       CASE WHEN s.sts IN ('IN_PROGRESS', 'COMPLETED') THEN DATEADD(MINUTE, -15, @now) ELSE NULL END,
       CASE WHEN s.sts = 'COMPLETED' THEN @now ELSE NULL END,
       CASE WHEN s.sts = 'COMPLETED' THEN N'Procedure completed without complications.' ELSE NULL END,
       s.tr, s.hold, DATEADD(MINUTE, -30, @now), @now
FROM @mrsSeed s
WHERE s.rec IS NOT NULL AND s.svc IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.medical_record_services mrs
      WHERE mrs.record_id = s.rec AND mrs.service_id = s.svc
  );

-- ============================================================================
-- 12. PRESCRIPTIONS & DETAILS (7 confirmed medical records)
-- ============================================================================
DECLARE @rxRecs TABLE (rec UNIQUEIDENTIFIER);
INSERT INTO @rxRecs VALUES (@rec1), (@rec2), (@rec3), (@rec4), (@rec5), (@rec6), (@rec7);

INSERT INTO dbo.prescriptions (prescription_id, record_id, created_at, updated_at)
SELECT NEWID(), r.rec, @now, @now
FROM @rxRecs r
WHERE r.rec IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM dbo.prescriptions p WHERE p.record_id = r.rec);

DECLARE @rx1 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec1);
DECLARE @rx2 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec2);
DECLARE @rx3 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec3);
DECLARE @rx4 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec4);
DECLARE @rx5 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec5);
DECLARE @rx6 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec6);
DECLARE @rx7 UNIQUEIDENTIFIER = (SELECT TOP 1 prescription_id FROM dbo.prescriptions WHERE record_id = @rec7);

DECLARE @rxdSeed TABLE (rx UNIQUEIDENTIFIER, med NVARCHAR(255), qty INT, instr NVARCHAR(1000));
INSERT INTO @rxdSeed VALUES
 (@rx1, N'Amlodipine 5mg Tablet',             30, N'Take 1 tablet orally each morning after breakfast (Uống 1 viên buổi sáng sau ăn).'),
 (@rx1, N'Coenzyme Q10 100mg Softgel',        30, N'Take 1 capsule daily with lunch.'),
 (@rx2, N'Metformin HCl 1000mg XR',           60, N'Take 1 tablet twice daily with morning and evening meals.'),
 (@rx2, N'Empagliflozin 10mg Tablet',         30, N'Take 1 tablet every morning with plenty of water.'),
 (@rx3, N'Paracetamol 250mg Pediatric Sachet',10, N'Dissolve 1 sachet in warm water every 6 hours when fever >= 38.5C.'),
 (@rx3, N'Isotonic Sea Water Nasal Spray',     1, N'Spray 2 puffs into each nostril 3 times daily before sleep and meals.'),
 (@rx4, N'Celecoxib 200mg Capsule',           10, N'Take 1 capsule twice daily after meals for 5 days.'),
 (@rx4, N'Eperisone 50mg Tablet',             15, N'Take 1 tablet three times daily after meals for muscle relaxation.'),
 (@rx5, N'Magnesium Lactate + Vitamin B6',    30, N'Take 1 tablet twice daily after breakfast and dinner.'),
 (@rx6, N'Rosuvastatin 10mg Tablet',          30, N'Take 1 tablet orally at bedtime.'),
 (@rx7, N'Aspirin 81mg Enteric-Coated',       30, N'Take 1 tablet daily after lunch; do not discontinue without cardiologist advice.'),
 (@rx7, N'Atorvastatin 20mg Tablet',          30, N'Take 1 tablet nightly.'),
 (@rx7, N'Bisoprolol 2.5mg Tablet',           30, N'Take 1 tablet each morning; hold if resting heart rate < 55 bpm.');

INSERT INTO dbo.prescription_details (prescription_detail_id, prescription_id, medicine_name, quantity, instruction)
SELECT NEWID(), s.rx, s.med, s.qty, s.instr
FROM @rxdSeed s
WHERE s.rx IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.prescription_details d WHERE d.prescription_id = s.rx AND d.medicine_name = s.med
  );

-- ============================================================================
-- 13. INVOICES, INVOICE DETAILS & PAYMENTS (PAID, PARTIAL, AWAITING_CASH, PENDING)
-- ============================================================================
DECLARE @invSeed TABLE (
    code VARCHAR(30), pat UNIQUEIDENTIFIER, appt UNIQUEIDENTIFIER,
    tot DECIMAL(18,2), disc DECIMAL(18,2), vat DECIMAL(18,2), grand DECIMAL(18,2),
    sts VARCHAR(50), pref VARCHAR(20), cdate DATETIME2
);
INSERT INTO @invSeed VALUES
 ('INV-' + @yearStr + '-900001', @pat1, @appt1, 430000.00,     0.00, 34400.00, 464400.00, 'PAID',          'CASH',          CAST(@dPast3 AS DATETIME2)),
 ('INV-' + @yearStr + '-900002', @pat3, @appt2, 470000.00, 20000.00, 36000.00, 486000.00, 'PAID',          'BANK_TRANSFER', CAST(@dPast2 AS DATETIME2)),
 ('INV-' + @yearStr + '-900003', @pat6, @appt3, 480000.00,     0.00, 38400.00, 518400.00, 'PAID',          'CASH',          CAST(@dPast2 AS DATETIME2)),
 ('INV-' + @yearStr + '-900004', @pat5, @appt4, 520000.00,     0.00, 41600.00, 561600.00, 'PARTIAL',       'CASH',          CAST(@dPast1 AS DATETIME2)),
 ('INV-' + @yearStr + '-900005', @pat2, @appt5, 250000.00,     0.00, 20000.00, 270000.00, 'AWAITING_CASH', 'CASH',          CAST(@dPast1 AS DATETIME2)),
 ('INV-' + @yearStr + '-900006', @pat7, @appt6, 270000.00,     0.00, 21600.00, 291600.00, 'AWAITING_CASH', 'CASH',          CAST(@dPast1 AS DATETIME2)),
 ('INV-' + @yearStr + '-900007', @pat4, @appt7, 630000.00, 30000.00, 48000.00, 648000.00, 'PENDING',       'BANK_TRANSFER', @now);

INSERT INTO dbo.invoices (
    invoice_id, patient_id, invoice_code, appointment_id,
    total_amount, discount_amount, vat, grand_total,
    status, preferred_payment_method, created_at, updated_at
)
SELECT NEWID(), s.pat, s.code, s.appt,
       s.tot, s.disc, s.vat, s.grand,
       s.sts, s.pref, s.cdate, s.cdate
FROM @invSeed s
WHERE s.pat IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM dbo.invoices i WHERE i.invoice_code = s.code);

DECLARE @inv1 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900001');
DECLARE @inv2 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900002');
DECLARE @inv3 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900003');
DECLARE @inv4 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900004');
DECLARE @inv5 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900005');
DECLARE @inv6 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900006');
DECLARE @inv7 UNIQUEIDENTIFIER = (SELECT TOP 1 invoice_id FROM dbo.invoices WHERE invoice_code = 'INV-' + @yearStr + '-900007');

DECLARE @invdSeed TABLE (inv UNIQUEIDENTIFIER, svc UNIQUEIDENTIFIER, price DECIMAL(18,2));
INSERT INTO @invdSeed VALUES
 (@inv1, @svcCardioConsult, 250000.00),
 (@inv1, @svcEcg,           180000.00),
 (@inv2, @svcGenConsult,    150000.00),
 (@inv2, @svcHba1c,         320000.00),
 (@inv3, @svcPediaConsult,  200000.00),
 (@inv3, @svcViral,         280000.00),
 (@inv4, @svcOrthoConsult,  220000.00),
 (@inv4, @svcOrthoRehab,    300000.00),
 (@inv5, @svcCardioConsult, 250000.00),
 (@inv6, @svcGenConsult,    150000.00),
 (@inv6, @svcCbc,           120000.00),
 (@inv7, @svcCardioConsult, 250000.00),
 (@inv7, @svcLipid,         380000.00);

INSERT INTO dbo.invoice_details (invoice_detail_id, invoice_id, service_id, unit_price, quantity, line_total, created_at, updated_at)
SELECT NEWID(), s.inv, s.svc, s.price, 1, s.price, @now, @now
FROM @invdSeed s
WHERE s.inv IS NOT NULL AND s.svc IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.invoice_details d WHERE d.invoice_id = s.inv AND d.service_id = s.svc
  );

DECLARE @paySeed TABLE (
    inv UNIQUEIDENTIFIER, amt DECIMAL(18,2), mth VARCHAR(50),
    tx VARCHAR(255), ok BIT, rsn NVARCHAR(255), sts VARCHAR(50)
);
INSERT INTO @paySeed VALUES
 (@inv1, 464400.00, 'CASH',          'TXN-SEED-900001', 1, N'Collected in full at Cashier Counter 1',      'SUCCESS'),
 (@inv2, 486000.00, 'BANK_TRANSFER', 'TXN-SEED-900002', 1, N'VietQR MBBank auto-confirmed transfer',       'SUCCESS'),
 (@inv3, 518400.00, 'CASH',          'TXN-SEED-900003', 1, N'Pediatric outpatient settlement at counter',  'SUCCESS'),
 (@inv4, 300000.00, 'CASH',          'TXN-SEED-900004', 1, N'Initial cash deposit; balance due 261,600',   'SUCCESS'),
 (@inv7, 648000.00, 'BANK_TRANSFER', 'TXN-SEED-900005', 0, N'Awaiting VietQR transfer confirmation',       'PENDING');

INSERT INTO dbo.payments (
    payment_id, invoice_id, amount, payment_method, transaction_id,
    is_success, reason, status, created_at, updated_at
)
SELECT NEWID(), s.inv, s.amt, s.mth, s.tx, s.ok, s.rsn, s.sts, @now, @now
FROM @paySeed s
WHERE s.inv IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM dbo.payments p WHERE p.transaction_id = s.tx);

-- ============================================================================
-- 14. DOCTOR - PATIENT REAL-TIME CHAT CONVERSATIONS & MESSAGES
-- ============================================================================
DECLARE @convSeed TABLE (pat UNIQUEIDENTIFIER, doc UNIQUEIDENTIFIER, last_msg NVARCHAR(1000), mins_ago INT);
INSERT INTO @convSeed VALUES
 (@pat1, @docCardio1,  N'Great, please bring your 7-day blood pressure log to tomorrow''s Holter review.', 18),
 (@pat3, @docGeneral1, N'Thank you Doctor, my morning fasting glucose dropped to 6.6 mmol/L today!',       42),
 (@pat6, @docPedia1,   N'Her temperature has been normal since last night. Thank you Dr. Thao!',           95),
 (@pat4, @docCardio1,  N'Your LDL cholesterol is 1.65 mmol/L - right on target. Keep up the routine.',     10);

INSERT INTO dbo.chat_conversations (
    conversation_id, patient_id, doctor_id, status, last_message, last_message_at, created_at, updated_at
)
SELECT NEWID(), s.pat, s.doc, 'ACTIVE', s.last_msg,
       DATEADD(MINUTE, -s.mins_ago, @now), DATEADD(DAY, -2, @now), DATEADD(MINUTE, -s.mins_ago, @now)
FROM @convSeed s
WHERE s.pat IS NOT NULL AND s.doc IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.chat_conversations c WHERE c.patient_id = s.pat AND c.doctor_id = s.doc
  );

DECLARE @conv1 UNIQUEIDENTIFIER = (SELECT TOP 1 conversation_id FROM dbo.chat_conversations WHERE patient_id = @pat1 AND doctor_id = @docCardio1);
DECLARE @conv2 UNIQUEIDENTIFIER = (SELECT TOP 1 conversation_id FROM dbo.chat_conversations WHERE patient_id = @pat3 AND doctor_id = @docGeneral1);
DECLARE @conv3 UNIQUEIDENTIFIER = (SELECT TOP 1 conversation_id FROM dbo.chat_conversations WHERE patient_id = @pat6 AND doctor_id = @docPedia1);
DECLARE @conv4 UNIQUEIDENTIFIER = (SELECT TOP 1 conversation_id FROM dbo.chat_conversations WHERE patient_id = @pat4 AND doctor_id = @docCardio1);

DECLARE @msgSeed TABLE (
    conv UNIQUEIDENTIFIER, sender UNIQUEIDENTIFIER, srole VARCHAR(20),
    body NVARCHAR(2000), is_read BIT, mins_ago INT
);
INSERT INTO @msgSeed VALUES
 (@conv1, @pat1,        'PATIENT', N'Good morning Dr. Viet, since starting Amlodipine 5mg my BP is averaging 128/80 mmHg.', 1, 60),
 (@conv1, @docCardio1,  'DOCTOR',  N'That is a solid response, Mr. An. Any ankle swelling or dizziness when standing?',     1, 35),
 (@conv1, @pat1,        'PATIENT', N'No dizziness or swelling at all, feeling much better climbing stairs.',                 1, 25),
 (@conv1, @docCardio1,  'DOCTOR',  N'Great, please bring your 7-day blood pressure log to tomorrow''s Holter review.',       0, 18),

 (@conv2, @pat3,        'PATIENT', N'Hello Dr. Nam, should I take Empagliflozin before or after breakfast?',                 1, 180),
 (@conv2, @docGeneral1, 'DOCTOR',  N'You can take it with or right before breakfast, and remember to stay well hydrated.',   1, 150),
 (@conv2, @pat3,        'PATIENT', N'Thank you Doctor, my morning fasting glucose dropped to 6.6 mmol/L today!',             0, 42),

 (@conv3, @pat6,        'PATIENT', N'Dr. Thao, baby Mai still had a mild cough yesterday evening but slept comfortably.',    1, 240),
 (@conv3, @docPedia1,   'DOCTOR',  N'Continue nasal saline spray before bedtime; a post-viral cough can linger 5-7 days.',   1, 190),
 (@conv3, @pat6,        'PATIENT', N'Her temperature has been normal since last night. Thank you Dr. Thao!',                 1, 95),

 (@conv4, @pat4,        'PATIENT', N'Hi Dr. Viet, are my fasting lipid and troponin lab results verified yet?',              1, 22),
 (@conv4, @docCardio1,  'DOCTOR',  N'Your LDL cholesterol is 1.65 mmol/L - right on target. Keep up the routine.',           0, 10);

INSERT INTO dbo.chat_messages (
    message_id, conversation_id, sender_id, sender_role, content, attachment_url, is_read, created_at
)
SELECT NEWID(), s.conv, s.sender, s.srole, s.body, NULL, s.is_read, DATEADD(MINUTE, -s.mins_ago, @now)
FROM @msgSeed s
WHERE s.conv IS NOT NULL AND s.sender IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.chat_messages m
      WHERE m.conversation_id = s.conv AND m.sender_id = s.sender AND m.content = s.body
  );
GO
