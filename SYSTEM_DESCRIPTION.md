# Hospital Management System — System Description

## 1. Overview

The **Hospital Management System** is a full-stack healthcare operations platform designed to digitize end-to-end hospital workflows—from patient onboarding and appointment booking to clinical consultations, diagnostic service queues, automated doctor shift scheduling, billing, and real-time doctor–patient communication.

The repository is organized as a two-part application:
- **`HospitalBE`** — A Spring Boot REST & WebSocket backend service handling business logic, security, scheduling optimization, payment verification, and persistence.
- **`hospital-fe`** — A Next.js web application providing role-based portals for Patients, Doctors, Department Managers, Cashiers, and Administrators.

---

## 2. System Architecture & Technology Stack

### Backend (`HospitalBE`)
- **Framework & Runtime:** Java 17, Spring Boot 4.1, Spring Web MVC, Spring WebFlux (`WebClient`)
- **Security & Auth:** Spring Security, OAuth2 Resource Server, JWT (access & refresh tokens), Firebase/Google Sign-In verification, Email OTP 2FA & password reset
- **Database & Migrations:** Microsoft SQL Server (`HospitalDB`), Spring Data JPA / Hibernate, HikariCP, Flyway (`db/migration/V1`–`V9`)
- **Caching & Concurrency:** Redis & Redisson (slot caching, distributed locking, temporary slot holds)
- **Optimization Engine:** Google OR-Tools (`ortools-java`, CP-SAT solver) for automated doctor shift scheduling
- **Real-Time Messaging:** Spring WebSocket + STOMP
- **Utilities & Docs:** Apache POI (Excel `.xlsx` bulk import), MapStruct, Lombok, Spring Mail (SMTP), Springdoc OpenAPI / Swagger UI (`/swagger-ui.html`)

### Frontend (`hospital-fe`)
- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Base UI, Lucide Icons, Motion animations, Recharts (analytics charts)
- **Data & State Management:** TanStack Query, TanStack Table, Zustand, React Hook Form + Zod validation, Axios
- **Real-Time & Integrations:** `@stomp/stompjs` (chat WebSocket), Firebase SDK (Google auth & presence), `react-webcam` (ID card capture for KYC)

### External Service Integrations
- **VietQR API:** Generates dynamic QR codes for appointment booking deposits and medical invoices.
- **MBBank Transaction Sync:** Smart background polling service that automatically reconciles incoming bank transfers against locked appointment slots and unpaid invoices.
- **CCCD OCR Extractor Service:** Local HTTP OCR service (`/api/v1/extract-cccd`) for extracting Vietnamese Citizen ID (CCCD) information during patient KYC onboarding.
- **SMTP Email Service:** Sends OTP codes, password setup links, and scheduled appointment reminders.

---

## 3. User Roles & Capabilities

The system enforces Role-Based Access Control (RBAC) across **5 distinct user roles**, each with its own dedicated portal:

### 1. Patient (`/patient`)
- **Onboarding & KYC:** Register with email OTP verification or Google Sign-In; verify identity by scanning/uploading a Citizen ID (CCCD) via OCR.
- **Multi-Step Appointment Booking:** Browse departments, available date/time slots, and doctors; review booking details and pay via VietQR within a 5-minute lock window.
- **Live Queue & Appointments:** View upcoming/past appointments, track today's queue status, cancel booked slots, and receive automated appointment reminders.
- **Clinical Records:** Access confirmed medical records, prescriptions, ordered clinical services, and verified test results.
- **Billing & Visit Closure:** View outstanding balances and invoice history, pay invoices via VietQR, and confirm visit closure after consultation.
- **Real-Time Chat & Notifications:** Message doctors directly with typing indicators and read receipts, and view system notifications.

### 2. Doctor (`/doctor`)
- **Daily Queue & Availability:** View daily patient queues, broadcast real-time availability status, and manage scheduled appointments.
- **Clinical Consultation:** Conduct patient visits, review historical medical records, and mark visits as completed.
- **Medical Records & Prescriptions:** Create, update, confirm, or cancel medical records (with change history tracking) and issue/manage prescriptions.
- **Diagnostic & Service Orders:** Order clinical/diagnostic services during consultations, work through room/department service queues, and upload/verify structured test results (including file attachments).
- **Schedule & Communication:** View personal monthly/range shift schedules and chat with patients in real time.

### 3. Department Manager (`/department-manager`)
- **Department-Scoped Operations:** Manage doctors (create, update, activate/deactivate) within their assigned department.
- **Patient Queue & Appointments:** Monitor department-level appointments and patient queues by date.
- **Schedule Oversight:** Review and publish generated doctor shift schedules for their department.
- **Service Queue Coordination:** View unassigned service requests and assign them to specific rooms within the department.

### 4. Cashier (`/cashier`)
- **Financial Dashboard:** Track revenue statistics and invoice collection summaries.
- **Invoice Management:** Create, view, update, and cancel invoices; generate VietQR payment codes.
- **Payment Collection:** Record manual cash payments at the counter, manage payment method selection (`CASH` vs. `BANK_TRANSFER`), and confirm counter settlements.
- **Visit Closure & Patient Lookup:** Close completed patient visits on behalf of patients and inspect patient billing profiles.

### 5. Administrator (`/admin`)
- **Hospital-Wide Management:** Full CRUD oversight of Departments, Rooms, Shifts, Medical Services, Doctors, Patients, Appointments, and Payments/Invoices.
- **Automated Shift Scheduling:** Generate conflict-free doctor schedules using the Google OR-Tools CP-SAT solver, review violations/summaries, and publish or cancel schedules.
- **Bulk Data Import:** Upload `.xlsx` Excel spreadsheets (up to 500 rows per file, atomic validation) to bulk-create **Doctors**, **Cashiers**, and **Department Managers**.
- **Service Request & Analytics Oversight:** Monitor hospital-wide analytics dashboards and manage unassigned diagnostic service requests.

---

## 4. Core End-to-End Workflows

### A. Authentication & Patient KYC
1. Users authenticate via email/password + Email OTP (2FA) or Google Sign-In (Firebase JWT).
2. Staff accounts (Doctors, Cashiers, Department Managers) receive password setup emails upon creation.
3. Patients complete identity verification by uploading/capturing their Citizen ID (CCCD), which is parsed by the OCR extractor service.

### B. Appointment Booking & Automated Payment Verification
1. `AppointmentScheduler` pre-generates available appointment slots into Redis and periodically cleans up expired slots.
2. When a patient selects a slot, `AppointmentService` locks the slot for **5 minutes** and generates a VietQR code.
3. `MBBankPollingScheduler` runs an adaptive smart polling loop (every 10 seconds when locked slots exist, 60 seconds when idle) to sync bank transactions, automatically confirm paid appointments, and release expired unpaid locks.
4. `AppointmentReminderService` schedules automated reminders for upcoming visits.

### C. Automated Doctor Shift Scheduling (OR-Tools)
1. Administrators trigger schedule generation for a date range via `/api/v1/schedule-generation`.
2. `OrToolsScheduleSolver` models doctors, shifts, and existing assignments as a Constraint Programming (CP-SAT) problem—enforcing rules such as no overlapping intervals, maximum 2 shifts per day, Sunday rest (including Saturday overnight shifts), and monthly target working hours.
3. Generated schedules record summaries and any constraint violations, and can be **published** to doctors or **cancelled** by an Admin or Department Manager.

### D. Clinical Consultation, Service Requests & Test Results
1. During a consultation, a doctor creates a **Medical Record** and optionally orders **Services** (labs, imaging, procedures).
2. Ordered services flow straight into room/department work queues following the lifecycle:
   `ORDERED → QUEUED → IN_PROGRESS → COMPLETED` (with `ON_HOLD` and `CANCELLED` states).
3. Clinical staff record and verify **Test Results** (with structured items and attachments) and issue **Prescriptions**.
4. Once the doctor completes the visit, the Patient or Cashier confirms **Visit Closure** (`CLOSED`).

### E. Billing & Payment Reconciliation
1. Invoices aggregate consultation and ordered service fees (`Invoice` + `InvoiceDetail`).
2. Patients can pay via **VietQR Bank Transfer** (automatically reconciled by `InvoicePollingScheduler`) or **Cash at the Counter** (confirmed by a Cashier).

### F. Real-Time Chat
1. Authenticated Patients and Doctors connect via STOMP over WebSocket.
2. Messages (`/app/chat.sendMessage`), read receipts (`/app/chat.read`), and typing indicators (`/app/chat.typing`) are broadcast to `/topic/chat/{conversationId}` and user-specific topics, while persisted in SQL Server.

---

## 5. Core Domain Entities

| Domain | Entities |
| :--- | :--- |
| **Users & Roles** | `User`, `Role`, `Admin`, `Doctor`, `Patient`, `Cashier`, `DepartmentManager` |
| **Hospital Structure** | `Department`, `Room`, `Shift`, `Service` |
| **Scheduling** | `ScheduleGeneration`, `ScheduleAssignment`, `ScheduleSummary`, `ScheduleViolation` |
| **Appointments** | `Appointment` |
| **Clinical Records** | `MedicalRecord`, `MedicalRecordHistory`, `MedicalRecordServiceItem`, `Prescription`, `PrescriptionDetail`, `TestResult`, `TestResultItem`, `TestResultHistory` |
| **Billing & Payments** | `Invoice`, `InvoiceDetail`, `Payment` |
| **Messaging** | `ChatConversation`, `ChatMessage` |

---

## 6. Repository Structure & API Overview

```text
HospitalManagement/
├── HospitalBE/                 # Spring Boot backend (Java 17, Maven)
│   ├── src/main/java/com/example/HospitalBE/
│   │   ├── admin/              # Admin management
│   │   ├── appointment/        # Slot generation, booking, MBBank polling, reminders
│   │   ├── auth/               # Login, OTP, Google Auth, JWT refresh, password reset
│   │   ├── cashier/            # Cashier profile & Excel import
│   │   ├── chat/               # REST & WebSocket/STOMP real-time chat
│   │   ├── common/             # Unified ApiResponse, AppException, ErrorCode, Pagination
│   │   ├── department/         # Departments CRUD
│   │   ├── department_manager/ # Department manager scoping & import
│   │   ├── doctor/             # Doctor CRUD, queue, visits, schedule, Excel import
│   │   ├── invoice/            # Invoices, stats, QR payment, counter payments
│   │   ├── medicalrecord/      # Medical records, prescriptions, service requests, test results
│   │   ├── patient/            # Patient registration, CCCD OCR verification, listing
│   │   ├── payment/            # Payment records
│   │   ├── role/               # Role management
│   │   ├── room/               # Room management
│   │   ├── schedule/           # OR-Tools CP-SAT solver & schedule generation/assignments
│   │   ├── security/           # JWT & OAuth2 security filters
│   │   ├── service/            # Medical service catalog
│   │   ├── shift/              # Shift definitions
│   │   ├── user/               # User accounts
│   │   └── utils/              # ExcelHelper, MBBankService, QRCodeService, OcrService
│   └── src/main/resources/
│       └── db/migration/       # Flyway SQL Server migrations (V1–V9)
│
├── hospital-fe/                # Next.js 16 frontend (React 19, TypeScript)
│   ├── app/
│   │   ├── (landing)/          # Public landing page
│   │   ├── (auth)/             # Login, Register, KYC scan/details, Forgot Password
│   │   ├── (protected)/        # Role portals: admin/, cashier/, department-manager/, doctor/, patient/
│   │   └── api/                # Next.js route handlers (KYC/OCR/register proxies)
│   ├── features/               # Feature-sliced modules per role & domain
│   ├── components/             # Shared UI and layout components
│   ├── config/                 # Role-based routing & navigation config
│   ├── lib/                    # Axios client, Firebase, token manager, React Query
│   └── stores/                 # Zustand stores (auth, sidebar)
│
└── HospitalDB                  # SQL Server database backup/file
```

### Key API Prefixes
- **REST API Base:** `/api/v1/{auth, admins, appointments, cashier, chat, departments, department-manager, doctors, invoices, medical-records, patients, prescriptions, roles, rooms, schedule-generation, schedule-assignments, service-requests, services, shifts, test-results, users}`
- **WebSocket / STOMP:** `/app/chat.sendMessage`, `/app/chat.read`, `/app/chat.typing`
- **API Documentation:** `/swagger-ui.html` (OpenAPI 3 at `/v3/api-docs`)
