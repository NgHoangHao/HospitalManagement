-- ============================================================================
-- Test data for the doctor examination flow (queue -> consult -> sign -> invoice)
-- ============================================================================
-- Creates:
--   * 1 doctor account  demo.doctor@hospital.com  / Demo@123   (Cardiology)
--   * 4 patient accounts demo.patient1..4@hospital.com / Demo@123
--   * today's schedule shifts for the demo doctor (morning + afternoon)
--   * 5 BOOKED appointments today, queue numbers 1..5, mixed complaints so the
--     triage priority (EMERGENCY / PRIORITY / SCHEDULED) is exercised
--
-- Idempotent: every insert is guarded, re-running changes nothing.
-- Password hash is BCrypt for "Demo@123" (10 rounds, Spring Security format).
-- Delete afterwards with rollback_demo_doctor_seed.sql.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
USE HospitalDB;
GO

DECLARE @pwd        VARCHAR(100) = '$2a$10$6vxG8iqzAskeen81bTIVZ.2SGJXPe0sXLMJRqF0hgF2HQg7lWvyVa';
DECLARE @roleDoctor UNIQUEIDENTIFIER = '5AB4C58F-1813-4369-BE37-994E216BDB74';
DECLARE @rolePatient UNIQUEIDENTIFIER = '0D0B16B0-8151-43E7-B030-3CA821E47E19';
DECLARE @dept       UNIQUEIDENTIFIER = '5861C1B2-3C60-4310-AC71-6F9C947C5C40'; -- Cardiology
DECLARE @room       UNIQUEIDENTIFIER = '5F208279-7F4F-4CCB-ABFE-92329BED200A'; -- Phong kham Tim mach 2
DECLARE @shiftAm    UNIQUEIDENTIFIER = '996E2DAC-25F1-4628-8788-3D2503F1A309'; -- SANG 07:00-12:00
DECLARE @shiftPm    UNIQUEIDENTIFIER = 'C8C066DF-F00F-454A-9D06-B93F743A3EE3'; -- CHIEU 13:00-17:00
DECLARE @now        DATETIME2 = SYSDATETIME();
DECLARE @today      DATE = CAST(@now AS DATE);

DECLARE @doctorId   UNIQUEIDENTIFIER;
DECLARE @genId      UNIQUEIDENTIFIER;
DECLARE @amId       UNIQUEIDENTIFIER;
DECLARE @pmId       UNIQUEIDENTIFIER;
DECLARE @p1 UNIQUEIDENTIFIER;
DECLARE @p2 UNIQUEIDENTIFIER;
DECLARE @p3 UNIQUEIDENTIFIER;
DECLARE @p4 UNIQUEIDENTIFIER;

-- ---------------------------------------------------------------------------
-- 1. Doctor account
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE email = 'demo.doctor@hospital.com')
BEGIN
    SET @doctorId = NEWID();
    INSERT INTO dbo.users (user_id, email, password, full_name, phone, date_of_birth, gender, address, status, created_at, updated_at)
    VALUES (@doctorId, 'demo.doctor@hospital.com', @pwd, N'Dr. Demo Cardiology', '0909000111',
            '1982-04-12', 'MALE', N'12 Nguyen Trai, District 1, HCMC', 'ACTIVE', @now, @now);

    INSERT INTO dbo.user_roles (user_id, role_id)
    SELECT @doctorId, @roleDoctor
    WHERE NOT EXISTS (SELECT 1 FROM dbo.user_roles WHERE user_id = @doctorId AND role_id = @roleDoctor);
END
ELSE
    SELECT @doctorId = user_id FROM dbo.users WHERE email = 'demo.doctor@hospital.com';

IF NOT EXISTS (SELECT 1 FROM dbo.doctors WHERE user_id = @doctorId)
BEGIN
    INSERT INTO dbo.doctors (user_id, experience_years, license_number, monthly_target_hours, specialty, department_id, status)
    VALUES (@doctorId, 12, 'LIC-DEMO-9001', 160, N'Cardiology', @dept, 'AVAILABLE');
END
ELSE
BEGIN
    UPDATE dbo.doctors
    SET status = 'AVAILABLE', department_id = @dept, specialty = N'Cardiology'
    WHERE user_id = @doctorId;
END

UPDATE dbo.users SET status = 'ACTIVE' WHERE user_id = @doctorId;

-- ---------------------------------------------------------------------------
-- 2. Patient accounts
-- ---------------------------------------------------------------------------
DECLARE @patients TABLE (idx INT, email VARCHAR(100), full_name NVARCHAR(200), phone VARCHAR(20),
                         dob DATE, gender VARCHAR(10), citizen VARCHAR(20), blood FLOAT);

INSERT INTO @patients (idx, email, full_name, phone, dob, gender, citizen, blood) VALUES
 (1, 'demo.patient1@hospital.com', N'Nguyen Van An',   '0909000201', '1985-03-14', 'MALE',   '079085009001', 2.0),
 (2, 'demo.patient2@hospital.com', N'Tran Thi Binh',   '0909000202', '1992-07-22', 'FEMALE', '079192009002', 3.0),
 (3, 'demo.patient3@hospital.com', N'Le Hoang Cuong',  '0909000203', '1978-11-05', 'MALE',   '079178009003', 1.0),
 (4, 'demo.patient4@hospital.com', N'Pham Thu Dung',   '0909000204', '2001-01-30', 'FEMALE', '079201009004', 2.0);

DECLARE @i INT = 1, @email VARCHAR(100), @full NVARCHAR(200), @phone VARCHAR(20), @dob DATE,
        @gender VARCHAR(10), @citizen VARCHAR(20), @blood FLOAT, @pid UNIQUEIDENTIFIER;

WHILE @i <= 4
BEGIN
    SELECT @email = email, @full = full_name, @phone = phone, @dob = dob,
           @gender = gender, @citizen = citizen, @blood = blood
    FROM @patients WHERE idx = @i;

    IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE email = @email)
    BEGIN
        SET @pid = NEWID();
        INSERT INTO dbo.users (user_id, email, password, full_name, phone, date_of_birth, gender, address, status, created_at, updated_at)
        VALUES (@pid, @email, @pwd, @full, @phone, @dob, @gender,
                N'Ho Chi Minh City', 'ACTIVE', @now, @now);

        INSERT INTO dbo.user_roles (user_id, role_id)
        SELECT @pid, @rolePatient
        WHERE NOT EXISTS (SELECT 1 FROM dbo.user_roles WHERE user_id = @pid AND role_id = @rolePatient);

        INSERT INTO dbo.patients (user_id, citizen_id, blood_type, blood_sugar, temperature, weight, status)
        VALUES (@pid, @citizen, @blood, 5.4, 36.8, 62.0, 'VERIFIED');
    END
    ELSE
        SELECT @pid = user_id FROM dbo.users WHERE email = @email;

    UPDATE dbo.users SET status = 'ACTIVE' WHERE user_id = @pid;
    IF NOT EXISTS (SELECT 1 FROM dbo.patients WHERE user_id = @pid)
        INSERT INTO dbo.patients (user_id, citizen_id, blood_type, blood_sugar, temperature, weight, status)
        VALUES (@pid, @citizen, @blood, 5.4, 36.8, 62.0, 'VERIFIED');

    IF @i = 1 SET @p1 = @pid;
    IF @i = 2 SET @p2 = @pid;
    IF @i = 3 SET @p3 = @pid;
    IF @i = 4 SET @p4 = @pid;

    SET @i = @i + 1;
END

-- ---------------------------------------------------------------------------
-- 3. Schedule generation + shifts for today
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.schedule_generations WHERE year_value = YEAR(@today) AND month_value = MONTH(@today))
BEGIN
    SET @genId = NEWID();
    INSERT INTO dbo.schedule_generations (id, year_value, month_value, status, started_at, completed_at,
                                          total_doctors, target_minutes, assigned_minutes, shortage_minutes)
    VALUES (@genId, YEAR(@today), MONTH(@today), 'COMPLETED', DATEADD(DAY, -7, @now), DATEADD(DAY, -7, @now),
            1, 480, 480, 0);
END
ELSE
    SELECT TOP 1 @genId = id FROM dbo.schedule_generations
    WHERE year_value = YEAR(@today) AND month_value = MONTH(@today) ORDER BY started_at DESC;

IF NOT EXISTS (SELECT 1 FROM dbo.schedule_assignments
               WHERE doctor_id = @doctorId AND work_date = @today AND shift_id = @shiftAm)
BEGIN
    SET @amId = NEWID();
    INSERT INTO dbo.schedule_assignments (id, assignment_type, overtime, status, work_date, working_minutes,
                                          department_id, doctor_id, generation_id, room_id, shift_id)
    VALUES (@amId, 'ROOM_ASSIGNED', 0, 'GENERATED', @today, 300, @dept, @doctorId, @genId, @room, @shiftAm);
END
ELSE
    SELECT @amId = id FROM dbo.schedule_assignments
    WHERE doctor_id = @doctorId AND work_date = @today AND shift_id = @shiftAm;

IF NOT EXISTS (SELECT 1 FROM dbo.schedule_assignments
               WHERE doctor_id = @doctorId AND work_date = @today AND shift_id = @shiftPm)
BEGIN
    SET @pmId = NEWID();
    INSERT INTO dbo.schedule_assignments (id, assignment_type, overtime, status, work_date, working_minutes,
                                          department_id, doctor_id, generation_id, room_id, shift_id)
    VALUES (@pmId, 'ROOM_ASSIGNED', 0, 'GENERATED', @today, 240, @dept, @doctorId, @genId, @room, @shiftPm);
END
ELSE
    SELECT @pmId = id FROM dbo.schedule_assignments
    WHERE doctor_id = @doctorId AND work_date = @today AND shift_id = @shiftPm;

UPDATE dbo.schedule_assignments
SET room_id = @room, department_id = @dept, status = 'GENERATED'
WHERE id IN (@amId, @pmId);

-- ---------------------------------------------------------------------------
-- 4. Today's appointments (BOOKED) with queue numbers 1..5
-- ---------------------------------------------------------------------------
DECLARE @appointments TABLE (
    qn INT PRIMARY KEY, patient UNIQUEIDENTIFIER, slot UNIQUEIDENTIFIER,
    startAt DATETIME2, endAt DATETIME2, reason NVARCHAR(255), status VARCHAR(20));

INSERT INTO @appointments (qn, patient, slot, startAt, endAt, reason, status) VALUES
 (1, @p1, @amId, DATEADD(MINUTE, 480, CAST(@today AS DATETIME2)), DATEADD(MINUTE, 510, CAST(@today AS DATETIME2)),
    N'Emergency: severe chest pain and shortness of breath', 'BOOKED'),
 (2, @p2, @amId, DATEADD(MINUTE, 510, CAST(@today AS DATETIME2)), DATEADD(MINUTE, 540, CAST(@today AS DATETIME2)),
    N'Persistent dry cough and fatigue for 5 days', 'BOOKED'),
 (3, @p3, @amId, DATEADD(MINUTE, 540, CAST(@today AS DATETIME2)), DATEADD(MINUTE, 570, CAST(@today AS DATETIME2)),
    N'Urgent follow-up after coronary stent placement', 'BOOKED'),
 (4, @p4, @pmId, DATEADD(MINUTE, 780, CAST(@today AS DATETIME2)), DATEADD(MINUTE, 810, CAST(@today AS DATETIME2)),
    N'Routine hypertension medication review', 'BOOKED'),
 (5, @p2, @pmId, DATEADD(MINUTE, 810, CAST(@today AS DATETIME2)), DATEADD(MINUTE, 840, CAST(@today AS DATETIME2)),
    N'Lipid panel results discussion', 'BOOKED');

DECLARE @qn INT = 1, @apptId UNIQUEIDENTIFIER;
DECLARE @p UNIQUEIDENTIFIER, @slot UNIQUEIDENTIFIER, @st DATETIME2, @en DATETIME2, @rsn NVARCHAR(255), @sts VARCHAR(20);

WHILE @qn <= 5
BEGIN
    SELECT @p = patient, @slot = slot, @st = startAt, @en = endAt, @rsn = reason, @sts = status
    FROM @appointments WHERE qn = @qn;

    -- Skip when this ticket was already seeded today (same doctor, patient and queue number).
    IF NOT EXISTS (SELECT 1 FROM dbo.appointments
                   WHERE doctor_id = @doctorId AND patient_id = @p
                     AND CONVERT(DATE, start_time) = @today AND queue_number = @qn)
    BEGIN
        SET @apptId = NEWID();
        INSERT INTO dbo.appointments (appointment_id, created_at, end_time, reason, slot_type,
                                      start_time, status, updated_at, doctor_id, patient_id,
                                      queue_number, schedule_id)
        VALUES (@apptId, @now, @en, @rsn, NULL, @st, @sts, @now, @doctorId, @p, @qn, @slot);
    END

    SET @qn = @qn + 1;
END

SELECT 'doctor' = @doctorId, 'today' = @today,
       'appointments_today' = (SELECT COUNT(*) FROM dbo.appointments
                               WHERE doctor_id = @doctorId AND CONVERT(DATE, start_time) = @today);
GO
