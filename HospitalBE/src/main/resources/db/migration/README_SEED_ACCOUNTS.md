# Seeded Hospital Accounts Reference (`V11__seed_hospital_data.sql`)

All `@hospital.com` accounts seeded by Flyway share the same credentials in local development:

- **Password:** `Demo@123`
- **2FA Login / Reset OTP:** `123456` *(automatically stored in Redis without sending external SMTP emails while `app.auth.demo-otp.enabled=true` in `application-flyway.yml`)*

---

## 1. Administrator (`/admin`)

| Email | Full Name | Notes |
| :--- | :--- | :--- |
| `admin@hospital.com` | Nguyen Minh Quan | Full hospital-wide administration, OR-Tools scheduling, Excel import, analytics |

## 2. Department Managers (`/department-manager`)

| Email | Full Name | Scoped Department | Employee Code |
| :--- | :--- | :--- | :--- |
| `manager.cardio@hospital.com` | Tran Thanh Tung | Cardiology | `DM-CARD-01` |
| `manager.general@hospital.com` | Le Thi Mai Huong | General Medicine | `DM-GENM-02` |
| `manager.pedia@hospital.com` | Pham Quoc Bao | Pediatrics | `DM-PEDI-03` |
| `manager.ortho@hospital.com` | Hoang Ngoc Lan | Orthopedics | `DM-ORTH-04` |

## 3. Doctors (`/doctor`)

| Email | Full Name | Department | Primary Room | License |
| :--- | :--- | :--- | :--- | :--- |
| `doctor.cardio1@hospital.com` | Dr. Dang Quoc Viet | Cardiology | `C-101` | `LIC-SEED-2001` |
| `doctor.cardio2@hospital.com` | Dr. Vu Thi Thanh Tam | Cardiology | `C-102` / `C-301` | `LIC-SEED-2002` |
| `doctor.general1@hospital.com` | Dr. Bui Hoang Nam | General Medicine | `GM-103` | `LIC-SEED-2003` |
| `doctor.pedia1@hospital.com` | Dr. Ngo Phuong Thao | Pediatrics | `P-203` | `LIC-SEED-2004` |
| `doctor.ortho1@hospital.com` | Dr. Doan Minh Khoi | Orthopedics | `O-101` | `LIC-SEED-2005` |
| `doctor.derma1@hospital.com` | Dr. Ly Khanh Linh | Dermatology | `D-101` | `LIC-SEED-2006` |

## 4. Cashiers (`/cashier`)

| Email | Full Name | Employee Code | Notes |
| :--- | :--- | :--- | :--- |
| `cashier1@hospital.com` | Truong My Duyen | `CSH-001` | Counter cash collection (`AWAITING_CASH`), invoice creation, visit closure |
| `cashier2@hospital.com` | Phan Gia Huy | `CSH-002` | Secondary billing counter |

## 5. Patients (`/patient`)

| Email | Full Name | KYC Status | CCCD (`citizen_id`) | Seeded Scenarios |
| :--- | :--- | :--- | :--- | :--- |
| `patient1@hospital.com` | Nguyen Van An | `VERIFIED` | `079075990001` | Closed Cardiology visit (`PAID`), today completed General Medicine visit, walk-in record, active chat |
| `patient2@hospital.com` | Tran Thi Bich Ngoc | `VERIFIED` | `079189990002` | Today emergency Cardiology queue + `DRAFT` record + active diagnostic requests (`IN_PROGRESS`/`QUEUED`/`ON_HOLD`), `AWAITING_CASH` invoice |
| `patient3@hospital.com` | Le Hoang Minh | `VERIFIED` | `079068990003` | Closed diabetes visit (`PAID` Bank Transfer), today Cardiology queue, active chat |
| `patient4@hospital.com` | Pham Thu Ha | `VERIFIED` | `079197990004` | Today completed Cardiology visit (`PENDING` VietQR invoice `INV-yyyy-900007`), walk-in Dermatology record, active chat |
| `patient5@hospital.com` | Vo Quoc Tuan | `VERIFIED` | `079083990005` | Closed Orthopedics visit (`PARTIAL` invoice), today afternoon Cardiology & morning General Medicine queue |
| `patient6@hospital.com` | Dang Ngoc Mai | `VERIFIED` | `079216990006` | Closed Pediatrics visit (`PAID`), today Pediatrics follow-up queue, active chat |
| `patient7@hospital.com` | Huynh Tan Phat | `VERIFIED` | `079072990007` | Completed General Medicine visit (`AWAITING_CASH` + `ORDERED` unassigned ultrasound), today afternoon Cardiology queue |
| `patient8@hospital.com` | Do Thi Thuy Tien | `UNVERIFIED` | *(none)* | Ready for testing CCCD OCR / KYC verification flow |

---

## Refreshing Today's Live Queue Later

`V11` runs once per database via Flyway. If several days pass and you want fresh `today .. today + 3` shifts and `BOOKED` queue tickets for a demo:

- **Seed / Refresh:** Run `HospitalBE/scripts/seed_doctor_demo.sql` against `HospitalDB`, then restart `HospitalBE` (so `AppointmentService.generateSlots()` refreshes Redis).
- **Clean Up Refresh Tickets Only:** Run `HospitalBE/scripts/rollback_demo_doctor_seed.sql` (removes `[DEMO-QUEUE]` rows while keeping `V11` accounts and clinical history intact).
