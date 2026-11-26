-- ============================================================================
-- Repeatable Daily Queue Refresh for Demo Doctor Examination Flow
-- ============================================================================
-- Refreshes PUBLISHED ROOM_ASSIGNED shifts (today .. today+3, skipping Sunday)
-- and seeds 5 15-minute-aligned BOOKED queue tickets for today's demo doctor
-- (`doctor.cardio1@hospital.com`) and patients (`patient1..4@hospital.com`).
--
-- Aligned with current HospitalBE schema (no appointments.doctor_id/slot_type,
-- valid GenerationStatus/AssignmentStatus = 'PUBLISHED', dynamic ShiftType lookup).
-- Idempotent: safe to run any day in the future; tagged with [DEMO-QUEUE] so
-- rollback_demo_doctor_seed.sql removes only these refreshed tickets.
-- ============================================================================

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
USE HospitalDB;
GO

DECLARE @now     DATETIME2    = SYSDATETIME();
DECLARE @today   DATE         = CAST(@now AS DATE);
DECLARE @demoPwd VARCHAR(100) = '$2a$10$6vxG8iqzAskeen81bTIVZ.2SGJXPe0sXLMJRqF0hgF2HQg7lWvyVa'; -- Demo@123

-- Resolve non-Sunday target dates for today .. today+3
DECLARE @d0 DATE = CASE WHEN ((DATEDIFF(DAY, '19000107', @today) % 7) + 7) % 7 = 0
                        THEN DATEADD(DAY, 1, @today) ELSE @today END;
DECLARE @d1 DATE = DATEADD(DAY, 1, @d0);
IF ((DATEDIFF(DAY, '19000107', @d1) % 7) + 7) % 7 = 0 SET @d1 = DATEADD(DAY, 1, @d1);
DECLARE @d2 DATE = DATEADD(DAY, 1, @d1);
IF ((DATEDIFF(DAY, '19000107', @d2) % 7) + 7) % 7 = 0 SET @d2 = DATEADD(DAY, 1, @d2);
DECLARE @d3 DATE = DATEADD(DAY, 1, @d2);
IF ((DATEDIFF(DAY, '19000107', @d3) % 7) + 7) % 7 = 0 SET @d3 = DATEADD(DAY, 1, @d3);

-- Ensure Roles, Department, Room, and Active Shifts exist
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'DOCTOR')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'DOCTOR', N'Attending physician', @now, @now);
IF NOT EXISTS (SELECT 1 FROM dbo.roles WHERE role_name = 'PATIENT')
    INSERT INTO dbo.roles (role_id, role_name, description, created_at, updated_at)
    VALUES (NEWID(), 'PATIENT', N'Registered hospital patient', @now, @now);

DECLARE @roleDoctor  UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'DOCTOR');
DECLARE @rolePatient UNIQUEIDENTIFIER = (SELECT TOP 1 role_id FROM dbo.roles WHERE role_name = 'PATIENT');

IF NOT EXISTS (SELECT 1 FROM dbo.departments WHERE department_name = N'Cardiology')
    INSERT INTO dbo.departments (department_id, department_name, description, status, created_at, updated_at)
    VALUES (NEWID(), N'Cardiology', N'Cardiovascular diagnostics and care.', 'ACTIVE', @now, @now);
DECLARE @deptCardio UNIQUEIDENTIFIER = (SELECT TOP 1 department_id FROM dbo.departments WHERE department_name = N'Cardiology');

IF NOT EXISTS (SELECT 1 FROM dbo.rooms WHERE room_number = 'C-101')
    INSERT INTO dbo.rooms (room_id, room_name, room_number, floor, department_id, room_type, status, capacity, created_at, updated_at)
    VALUES (NEWID(), N'Cardiology Consultation Room 1', 'C-101', N'3rd Floor', @deptCardio, 'CONSULTATION', 'ACTIVE', 3, @now, @now);
DECLARE @roomCardio UNIQUEIDENTIFIER = (SELECT TOP 1 room_id FROM dbo.rooms WHERE room_number = 'C-101');

IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE type = 'MORNING' AND active = 1)
    INSERT INTO dbo.shifts (shift_id, shift_code, shift_name, start_time, end_time, duration_minutes, type, overnight, active)
    VALUES (NEWID(), 'SHIFT_MORNING', N'Morning Shift', '07:30:00', '11:30:00', 240, 'MORNING', 0, 1);
IF NOT EXISTS (SELECT 1 FROM dbo.shifts WHERE type = 'AFTERNOON' AND active = 1)
    INSERT INTO dbo.shifts (shift_id, shift_code, shift_name, start_time, end_time, duration_minutes, type, overnight, active)
    VALUES (NEWID(), 'SHIFT_AFTERNOON', N'Afternoon Shift', '13:00:00', '17:00:00', 240, 'AFTERNOON', 0, 1);

DECLARE @shiftAm UNIQUEIDENTIFIER, @shiftAmStart TIME, @shiftAmDur INT;
SELECT TOP 1 @shiftAm = shift_id, @shiftAmStart = start_time, @shiftAmDur = duration_minutes
FROM dbo.shifts WHERE type = 'MORNING' AND active = 1 ORDER BY shift_code;

DECLARE @shiftPm UNIQUEIDENTIFIER, @shiftPmStart TIME, @shiftPmDur INT;
SELECT TOP 1 @shiftPm = shift_id, @shiftPmStart = start_time, @shiftPmDur = duration_minutes
FROM dbo.shifts WHERE type = 'AFTERNOON' AND active = 1 ORDER BY shift_code;

-- Self-bootstrap doctor.cardio1@hospital.com if run standalone
IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE email = 'doctor.cardio1@hospital.com')
BEGIN
    DECLARE @newDocId UNIQUEIDENTIFIER = NEWID();
    INSERT INTO dbo.users (user_id, email, password, full_name, phone, date_of_birth, gender, address, status, created_at, updated_at)
    VALUES (@newDocId, 'doctor.cardio1@hospital.com', @demoPwd, N'Dr. Dang Quoc Viet', '0988770006',
            '1979-03-14', 'MALE', N'15 Pasteur, District 1, Ho Chi Minh City', 'ACTIVE', @now, @now);
    INSERT INTO dbo.user_roles (user_id, role_id) VALUES (@newDocId, @roleDoctor);
    INSERT INTO dbo.doctors (user_id, specialty, license_number, experience_years, monthly_target_hours, status, department_id)
    VALUES (@newDocId, N'Interventional Cardiology', 'LIC-SEED-2001', 15, 160, 'AVAILABLE', @deptCardio);
END;
DECLARE @doctorId UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'doctor.cardio1@hospital.com');

-- Self-bootstrap patient1..4@hospital.com if run standalone
DECLARE @patSeed TABLE (idx INT, email VARCHAR(255), full_name NVARCHAR(255), phone VARCHAR(20), citizen VARCHAR(20));
INSERT INTO @patSeed VALUES
 (1, 'patient1@hospital.com', N'Nguyen Van An',      '0988770014', '079075990001'),
 (2, 'patient2@hospital.com', N'Tran Thi Bich Ngoc', '0988770015', '079189990002'),
 (3, 'patient3@hospital.com', N'Le Hoang Minh',      '0988770016', '079068990003'),
 (4, 'patient4@hospital.com', N'Pham Thu Ha',        '0988770017', '079197990004');

INSERT INTO dbo.users (user_id, email, password, full_name, phone, date_of_birth, gender, address, status, created_at, updated_at)
SELECT NEWID(), s.email, @demoPwd, s.full_name,
       CASE WHEN EXISTS (SELECT 1 FROM dbo.users u2 WHERE u2.phone = s.phone) THEN NULL ELSE s.phone END,
       '1990-01-01', 'MALE', N'Ho Chi Minh City', 'ACTIVE', @now, @now
FROM @patSeed s
WHERE NOT EXISTS (SELECT 1 FROM dbo.users u WHERE u.email = s.email);

INSERT INTO dbo.user_roles (user_id, role_id)
SELECT u.user_id, @rolePatient
FROM @patSeed s
JOIN dbo.users u ON u.email = s.email
WHERE NOT EXISTS (SELECT 1 FROM dbo.user_roles ur WHERE ur.user_id = u.user_id AND ur.role_id = @rolePatient);

INSERT INTO dbo.patients (user_id, citizen_id, blood_sugar, blood_type, weight, temperature, status)
SELECT u.user_id,
       CASE WHEN EXISTS (SELECT 1 FROM dbo.patients p2 WHERE p2.citizen_id = s.citizen) THEN NULL ELSE s.citizen END,
       5.5, 1.0, 62.0, 36.7, 'VERIFIED'
FROM @patSeed s
JOIN dbo.users u ON u.email = s.email
WHERE NOT EXISTS (SELECT 1 FROM dbo.patients p WHERE p.user_id = u.user_id);

DECLARE @p1 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient1@hospital.com');
DECLARE @p2 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient2@hospital.com');
DECLARE @p3 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient3@hospital.com');
DECLARE @p4 UNIQUEIDENTIFIER = (SELECT TOP 1 user_id FROM dbo.users WHERE email = 'patient4@hospital.com');

-- Ensure current month generation exists with valid PUBLISHED status
IF NOT EXISTS (SELECT 1 FROM dbo.schedule_generations WHERE year_value = YEAR(@d0) AND month_value = MONTH(@d0))
BEGIN
    INSERT INTO dbo.schedule_generations (
        id, year_value, month_value, status, started_at, completed_at,
        total_doctors, target_minutes, assigned_minutes, shortage_minutes
    )
    VALUES (NEWID(), YEAR(@d0), MONTH(@d0), 'PUBLISHED', @now, @now, 1, 9600, 9600, 0);
END;
DECLARE @genId UNIQUEIDENTIFIER = (
    SELECT TOP 1 id FROM dbo.schedule_generations WHERE year_value = YEAR(@d0) AND month_value = MONTH(@d0)
);

-- Ensure PUBLISHED ROOM_ASSIGNED shifts exist for @d0..@d3 (morning + afternoon)
DECLARE @dates TABLE (wdate DATE);
INSERT INTO @dates VALUES (@d0), (@d1), (@d2), (@d3);

INSERT INTO dbo.schedule_assignments (
    id, generation_id, doctor_id, department_id, shift_id, room_id,
    work_date, assignment_type, working_minutes, overtime, status
)
SELECT NEWID(),
       CASE WHEN YEAR(d.wdate) = YEAR(@d0) AND MONTH(d.wdate) = MONTH(@d0) THEN @genId ELSE NULL END,
       @doctorId, @deptCardio, sh.shift_id, @roomCardio,
       d.wdate, 'ROOM_ASSIGNED', sh.duration_minutes, 0, 'PUBLISHED'
FROM @dates d
CROSS JOIN (
    SELECT @shiftAm AS shift_id, @shiftAmDur AS duration_minutes
    UNION ALL
    SELECT @shiftPm AS shift_id, @shiftPmDur AS duration_minutes
) sh
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.schedule_assignments sa
    WHERE sa.doctor_id = @doctorId AND sa.work_date = d.wdate AND sa.shift_id = sh.shift_id
)
AND NOT EXISTS (
    SELECT 1 FROM dbo.schedule_assignments sa2
    WHERE sa2.room_id = @roomCardio AND sa2.work_date = d.wdate AND sa2.shift_id = sh.shift_id AND sa2.status <> 'CANCELLED'
);

DECLARE @saAm UNIQUEIDENTIFIER = (
    SELECT TOP 1 id FROM dbo.schedule_assignments
    WHERE doctor_id = @doctorId AND work_date = @d0 AND shift_id = @shiftAm AND status <> 'CANCELLED'
);
DECLARE @saPm UNIQUEIDENTIFIER = (
    SELECT TOP 1 id FROM dbo.schedule_assignments
    WHERE doctor_id = @doctorId AND work_date = @d0 AND shift_id = @shiftPm AND status <> 'CANCELLED'
);

-- Seed 5 15-minute-aligned BOOKED queue tickets for @d0 (using high slot indices 8..12 so V11 slots 0..2 never collide)
DECLARE @amSec INT = DATEDIFF(SECOND, '00:00:00', @shiftAmStart);
DECLARE @pmSec INT = DATEDIFF(SECOND, '00:00:00', @shiftPmStart);

DECLARE @demoAppts TABLE (
    qn INT PRIMARY KEY, pat UNIQUEIDENTIFIER, sched UNIQUEIDENTIFIER,
    base_sec INT, slot_idx INT, reason NVARCHAR(255)
);
INSERT INTO @demoAppts VALUES
 (11, @p1, @saAm, @amSec, 8, N'[DEMO-QUEUE] Emergency: acute chest pain and shortness of breath'),
 (12, @p2, @saAm, @amSec, 9, N'[DEMO-QUEUE] Persistent palpitations and dizziness for 3 days'),
 (13, @p3, @saAm, @amSec,10, N'[DEMO-QUEUE] Urgent follow-up after coronary stent placement'),
 (14, @p4, @saPm, @pmSec, 8, N'[DEMO-QUEUE] Routine hypertension medication adjustment'),
 (15, @p2, @saPm, @pmSec, 9, N'[DEMO-QUEUE] Lipid panel results review');

INSERT INTO dbo.appointments (
    appointment_id, patient_id, schedule_id, start_time, end_time,
    status, reason, created_at, updated_at, queue_number
)
SELECT NEWID(), d.pat, d.sched,
       DATEADD(MINUTE, d.slot_idx * 15, DATEADD(SECOND, d.base_sec, CAST(@d0 AS DATETIME2))),
       DATEADD(MINUTE, (d.slot_idx + 1) * 15, DATEADD(SECOND, d.base_sec, CAST(@d0 AS DATETIME2))),
       'BOOKED', d.reason, @now, @now, d.qn
FROM @demoAppts d
WHERE d.sched IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM dbo.appointments a
      WHERE a.schedule_id = d.sched
        AND a.start_time = DATEADD(MINUTE, d.slot_idx * 15, DATEADD(SECOND, d.base_sec, CAST(@d0 AS DATETIME2)))
  );

SELECT 'doctor'        = @doctorId,
       'target_date'   = @d0,
       'demo_tickets'  = (SELECT COUNT(*) FROM dbo.appointments WHERE reason LIKE N'[[]DEMO-QUEUE]%'),
       'total_booked'  = (SELECT COUNT(*) FROM dbo.appointments a
                          JOIN dbo.schedule_assignments sa ON sa.id = a.schedule_id
                          WHERE sa.doctor_id = @doctorId AND CONVERT(DATE, a.start_time) = @d0);
GO
