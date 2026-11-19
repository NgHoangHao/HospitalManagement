# HospitalManagement — Báo cáo chức năng & luồng hoạt động (dành cho Tester)

Tài liệu mô tả toàn bộ chức năng hiện có của hệ thống, kiến trúc, luồng nghiệp vụ
end-to-end, dữ liệu test và checklist kiểm thử.

---

## 1. Tổng quan hệ thống

| Thành phần | Công nghệ | Cổng mặc định |
|---|---|---|
| Frontend | Next.js 16 (App Router) + React 19 + TypeScript + TailwindCSS 4 + shadcn/ui + TanStack Query + Zustand | `http://localhost:3000` |
| Backend | Spring Boot 4 (Java 21), Spring Security + JWT (OAuth2 Resource Server), JPA/Hibernate | `http://localhost:8080` |
| Database | Microsoft SQL Server (`localhost\SQLEXPRESS`, DB `HospitalDB`), Flyway migration | `1433` |
| Cache / Lock | Redis (OTP, slot locking, reminder) | `6379` |
| Real-time | WebSocket STOMP (`/ws`, `/ws-sockjs`) — chat doctor ↔ patient | `8080` |
| Thanh toán | MBBank transaction polling + VietQR | — |
| Upload | Lưu file local, phục vụ tại `/uploads/**` | `8080` |
| API docs | Swagger UI | `http://localhost:8080/swagger-ui.html` |

**Chuẩn response:** mọi API trả về `ApiResponse<T>`:
```json
{ "success": true, "status": 200, "message": "...", "data": {...}, "timestamp": "..." }
```
Khi lỗi nghiệp vụ: `success = false`, `status` là HTTP code tương ứng (`GlobalExceptionHandler`).

**Prefix API:** `/api/v1`

---

## 2. Vai trò & phân quyền

| Role | Mã | Trang | Ghi chú |
|---|---|---|---|
| Bệnh nhân | `PATIENT` | `/patient/*` | Tự đăng ký, đặt lịch, xem hồ sơ, thanh toán, chat |
| Bác sĩ | `DOCTOR` | `/doctor/*` | Khám, ghi hồ sơ, kê đơn, chỉ định xét nghiệm |
| Quản lý khoa | `DEPARTMENTMANAGER` | `/department-manager/*` | Quản lý bác sĩ & lịch trong khoa mình |
| Thu ngân | `CASHIER` | `/cashier/*` | Hóa đơn, thu tiền, đóng ca khám |
| Quản trị | `ADMIN` | `/admin/*` | Toàn bộ danh mục, nhân sự, báo cáo |

**Cơ chế bảo vệ**
- FE: `components/auth/auth-guard.tsx` (kiểm tra đăng nhập) và `components/auth/role-guard.tsx`
  (sai role → chuyển `/forbidden`, chưa đăng nhập → `/login`).
- BE: `@PreAuthorize("hasRole('...')")` trên từng endpoint.
- Public (không cần token): `/api/v1/auth/**`, `/api/v1/patients/**`, `/api/v1/appointments/**`,
  `/uploads/**`, `/ws/**`. Mọi đường dẫn khác cần Bearer JWT.
- JWT: access token + refresh token; interceptor Axios tự refresh khi gặp 401
  (`lib/axios.ts`), refresh thất bại → xóa session và về `/login`.

---

## 3. Xác thực & tài khoản (`/api/v1/auth`, `/api/v1/patient(s)`, `/api/v1/user`)

### 3.1 Đăng nhập (có OTP email)
1. `POST /auth/login` `{email, password}` → BE kiểm tra mật khẩu, sinh OTP 6 số lưu Redis (5 phút)
   và gửi email.
2. `POST /auth/verify-otp` `{email, otp}` → trả `accessToken`, `refreshToken`, `roles`.
3. `POST /auth/refresh-token` `{refreshToken}` → cấp access token mới.
4. `POST /auth/logout` → vô hiệu hóa token.
5. Quên mật khẩu: `POST /auth/forgot-password` → OTP → `POST /auth/verify-forgototp` →
   `POST /auth/set-password`.
6. Google: `POST /auth/google-login` `{idToken}` (Firebase).

> **Tester lưu ý:** OTP không hiện trên màn hình, chỉ gửi email. Khi test offline có thể
> đọc OTP trong Redis với key `OTP:<email>`.

### 3.2 Đăng ký bệnh nhân (KYC CCCD)
1. `/register` → khai báo email/phone.
2. `/register/kyc` → chọn phương thức: quét CCCD bằng camera (OCR) hoặc tải ảnh.
3. `POST /patients/verify-citizen` (multipart `idCardImage`) → OCR trả thông tin CCCD.
4. `/register/kyc/details` → xác nhận thông tin, `POST /patients/register` (gửi OTP) →
   `POST /patients/verify-register-otp` → tạo tài khoản `PATIENT` trạng thái `VERIFIED`.

### 3.3 Hồ sơ cá nhân
- `GET /user/getme` — trả đúng kiểu con theo role (Patient/Doctor/Cashier/Admin/DepartmentManager).
- `PUT /user/profile` (multipart: fullName, phone, dateOfBirth, gender, address, avatar).

---

## 4. Luồng nghiệp vụ chính (End-to-End)

### Luồng A — Đặt lịch khám (Bệnh nhân)

```
Chọn khoa → Chọn bác sĩ → Chọn khung giờ → Xem lại → Thanh toán → Hoàn tất
```

| Bước | Trang | API |
|---|---|---|
| 1. Chọn khoa | `/patient/appointments/booking` | `GET /appointments/slots?state` / `GET /departments` |
| 2. Chọn bác sĩ | `.../booking/doctor` | `GET /appointments/slots/doctors` |
| 3. Chọn giờ | `.../booking/time` | `GET /appointments/slots?departmentId&startDate` |
| 4. Xem lại | `.../booking/review` | — |
| 5. Thanh toán | `.../booking/payment` | `POST /appointments/slots/book`, `POST /appointments/slots/confirm-payment` |
| 6. Hoàn tất | `.../booking/complete` | — |

**Quy tắc khung giờ**
- Slot dài **15 phút**, sinh cho **3 ngày** tới (hôm nay + 2 ngày) từ `schedule_assignments`
  có phòng (`ROOM_ASSIGNED`).
- Khi bấm đặt: slot chuyển `LOCKED` trong **7 phút** (`PAYMENT_TIMEOUT_MINUTES`); Redis ZSET
  `appointment:slots:locked` + Redisson lock chống 2 người đặt cùng lúc.
- Quá 7 phút không thanh toán: scheduler chạy mỗi **15 giây** giải phóng slot (`releaseExpiredLockedSlots`).
- `MBBankPollingScheduler` quét giao dịch chuyển khoản đúng nội dung/số tiền để tự xác nhận.
- Slot hết ngày bị xóa bởi cron `0 0 0 * * *` (Asia/Ho_Chi_Minh).

**Trạng thái appointment:** `AVAILABLE → LOCKED → BOOKED → COMPLETED → CLOSED`

### Luồng B — Khám bệnh (Bác sĩ)

```
Queue → Gọi bệnh nhân → Khám (vitals, chẩn đoán) → Chỉ định dịch vụ/xét nghiệm
      → Kê đơn → Ghi hồ sơ (Draft) → Ký & hoàn tất → Hóa đơn tự sinh
```

| Bước | Trang | API |
|---|---|---|
| Xem queue trong ngày | `/doctor/queue` | `GET /doctors/queue?date` |
| Dashboard (Call Next) | `/doctor` | `GET /doctors/queue`, `POST /doctors/queue/{appointmentId}/complete` |
| Khám | `/doctor/consultation/[ticketId]` | `GET /doctors/queue`, `POST /medical-records` |
| Lưu nháp | — | `POST /medical-records` (DRAFT) hoặc `PUT /medical-records/{id}` |
| Kê đơn | — | `POST /prescriptions` (`medicalId`, `prescriptionDetail[]`) |
| Chỉ định dịch vụ | — | `POST /service-requests/record/{recordId}` |
| Xét nghiệm | — | `POST /test-results` (multipart) |
| Ký & hoàn tất | — | `POST /medical-records/{id}/confirm` → `POST /doctors/queue/{appointmentId}/complete` |
| Bệnh án | `/doctor/medical-records` | `POST /medical-records/page` |
| Bệnh nhân của tôi | `/doctor/patients` | `GET /doctors/me/patients`, `GET /medical-records/patient/{patientId}` |
| Lịch làm việc | `/doctor/schedule` | `GET /doctors/schedule?from&to` |
| Trạng thái trực | Sidebar | `GET/PATCH /doctors/me/status` (`AVAILABLE/BUSY/OFFLINE`) |
| Hàng đợi dịch vụ | `/doctor/service-queue` | `GET /service-requests/room/{roomId}/work`, `POST /service-requests/{id}/start|complete` |

**Trạng thái hồ sơ bệnh án:** `DRAFT → CONFIRMED` (hoặc `CANCELLED`).
**Trạng thái chỉ định dịch vụ:** `ORDERED → QUEUED → IN_PROGRESS → COMPLETED`
(nhánh `ON_HOLD`, `CANCELLED` là trạng thái cuối).
**Trạng thái xét nghiệm:** `DRAFT → COMPLETED → VERIFIED` (hoặc `CANCELLED`).

**Ưu tiên hàng đợi (priority):** `EMERGENCY`, `PRIORITY`, `SCHEDULED`, `WALK_IN`.
BE suy ra từ nội dung `reason` của appointment (`emergency`, `urgent`, `priority`, các từ tiếng Việt
tương ứng), hiển thị badge trên queue/dashboard.

### Luồng C — Thanh toán & Thu ngân

| Bước | Trang | API |
|---|---|---|
| Bệnh nhân xem hóa đơn | `/patient/billing`, `/patient/billing/[invoiceId]` | `GET /invoices/page-by-patient`, `GET /invoices/{id}`, `GET /invoices/pending/total` |
| Chọn phương thức | — | `POST /invoices/{id}/payment-method` |
| Lấy QR chuyển khoản | — | `GET /invoices/{id}/qr-code` |
| Hủy hóa đơn | — | `POST /invoices/{id}/cancel` |
| Thu ngân xem danh sách | `/cashier/invoice-management` | `POST /invoices/page`, `GET /invoices/stats` |
| Thu tiền mặt | `/cashier/invoice-management/[id]` | `POST /invoices/{id}/payments` |
| Tạo hóa đơn thủ công | `/cashier/invoice-management/create` | `POST /invoices`, `PUT /invoices/{id}` |
| Đóng ca khám | `/cashier/invoice-management/[id]` | `POST /appointments/{appointmentId}/confirm-closure` |

**Trạng thái hóa đơn:** `PENDING → AWAITING_CASH → PAID` (hoặc `PARTIAL`, `REFUNDED`,
`CANCELLED`, `FAILED`). **Thanh toán:** `PENDING → SUCCESS` (hoặc `FAILED`, `REFUNDED`).
`InvoicePollingScheduler` tự đối soát giao dịch chuyển khoản mỗi 60 giây.

**Đóng ca khám:** sau khi bác sĩ ký (`COMPLETED`), bệnh nhân hoặc thu ngân gọi
`confirm-closure` → appointment `CLOSED` (trạng thái cuối).

### Luồng D — Quản lý khoa (Department Manager)

| Chức năng | Trang | API |
|---|---|---|
| Dashboard khoa | `/department-manager` | `GET /appointments/department` |
| Danh sách/chi tiết bác sĩ | `/department-manager/doctor-management(/[id])` | `GET /doctors`, `GET /doctors/{id}` (tự giới hạn theo khoa) |
| Tạo/cập nhật bác sĩ | — | `POST /doctors`, `PUT /doctors/{id}` (multipart) |
| Khóa/kích hoạt bác sĩ | — | `DELETE /doctors/{id}`, `PATCH /doctors/{id}/activate` |
| Lịch làm việc khoa | `/department-manager/schedule` | `GET /schedule-assignment`, `POST /schedule-generation/generate` |
| Bệnh nhân trong khoa | `/department-manager/patient-management` | `POST /patients/page-by-doctor` |

### Luồng E — Quản trị hệ thống (Admin)

| Nhóm | Trang | API chính |
|---|---|---|
| Dashboard | `/admin` | số liệu tổng hợp |
| Lịch hẹn | `/admin/appointments` | `POST /appointments/page`, `GET /appointments/detail/{id}` |
| Bệnh nhân | `/admin/patient-management(/[id])` | `POST /patients/page`, `GET /patients/{id}` |
| Bác sĩ | `/admin/doctor-management(/[id])` | `/doctors` CRUD + `/doctors/import` |
| Khoa | `/admin/departments` | `GET/POST/PUT/PATCH/DELETE /departments` |
| Dịch vụ | `/admin/services` | `GET /services/get-all`, `POST/PUT/PATCH/DELETE /services` |
| Phòng | `/admin/room-management` | `GET/POST/PUT/DELETE /rooms` |
| Lịch trực | `/admin/schedule-management` | `/schedule-generation`, `/schedule-assignment`, `/shifts` |
| Thanh toán | `/admin/payment-management` | `/invoices` (xem, thống kê, export CSV) |
| Chỉ định dịch vụ | `/admin/service-requests` | `/service-requests` (gán phòng, hủy) |
| Import Excel | `/admin/data-import` | `/cashier/import`, `/department-manager/import` (+ `/doctors/import`) |
| Hồ sơ | `/admin/profile` | `GET /user/getme`, `PUT /user/profile` |

**Tạo tài khoản nhân sự:** Admin tạo bác sĩ/thu ngân/quản lý khoa → BE sinh mật khẩu tạm
hoặc gửi email mời → người dùng đặt mật khẩu qua `POST /auth/set-password`.

**Import Excel (`.xlsx`, tối đa 500 dòng):**
- Doctor: 11 cột — `fullName, email, phone, dateOfBirth, gender, address, specialty,
  licenseNumber, experienceYears, monthlyTargetHours, departmentName`.
  BE validate từng dòng và trả **mảng lỗi** (`data` là `string[]`) khi fail.
- Cashier: 8 cột — `fullName, email, phone, dateOfBirth, gender, address, employeeCode, avatarUrl`.
- Department Manager: 9 cột — như trên + `departmentName`, `avatarUrl`.
- UI hiển thị danh sách cột, tải template CSV, kéo–thả file, hiển thị lỗi theo dòng.

### Luồng F — Chat bác sĩ ↔ bệnh nhân

- Bệnh nhân: `/patient/chat`; Bác sĩ: `/doctor/chat`.
- REST: `GET /chat/conversations`, `POST /chat/conversations`, `GET /chat/conversations/{id}/messages`,
  `POST /chat/conversations/{id}/messages`, `PUT .../read`, `GET /chat/eligible-doctors`.
- WebSocket STOMP: endpoint `/ws` (hoặc `/ws-sockjs`), broker `/topic`, `/queue`;
  gửi tới `/app/chat.sendMessage`, `/app/chat.read`, `/app/chat.typing`.
- Hiển thị trạng thái online/typing/đã đọc (Redis presence).

---

## 5. Danh mục API theo controller

| Controller | Base path | Chức năng |
|---|---|---|
| AuthController | `/auth` | login, verify-otp, refresh-token, google-login, set-password, quên mật khẩu, logout |
| PatientController | `/patients` | đăng ký, verify-register-otp, verify-citizen (OCR), phân trang, chi tiết, page-by-doctor |
| UserController | `/user` | getme, cập nhật hồ sơ, xóa mềm user |
| AppointmentController | `/appointments` | slots, slots/doctors, book, confirm-payment, cancel, page, page-by-patient, department, today/latest, detail, confirm-closure |
| DoctorController | `/doctors` | CRUD, queue, queue complete, me/visits, me/patients, me/status, schedule, import |
| MedicalRecordController | `/medical-records` | create, page, get, update, confirm, cancel, patient history, my records |
| PrescriptionController | `/prescriptions` | create, get by id/record, update, delete |
| TestResultController | `/test-results` | create (multipart), page, get, by record, update, verify, cancel |
| ServiceRequestController | `/service-requests` | order, by record, work by room/department, unassigned, assign, start, complete, hold, resume, cancel |
| InvoiceController | `/invoices` | create, page, stats, detail, update, payment-method, payments, qr-code, cancel, page-by-patient, pending total |
| CashierController | `/cashier` | create, import, get-page |
| DepartmentManagerController | `/department-manager` | create, import, list |
| DepartmentController | `/departments` | CRUD + đổi trạng thái |
| ServiceController | `/services` | CRUD + đổi trạng thái |
| RoomController | `/rooms` | CRUD |
| ShiftController | `/shifts` | CRUD ca trực |
| ScheduleGenerationController | `/schedule-generation` | sinh lịch tháng, xem, cập nhật trạng thái |
| ScheduleAssignmentController | `/schedule-assignment` | danh sách/chi tiết phân công, tạo, xóa |
| ChatController | `/chat` | hội thoại, tin nhắn, đã đọc, bác sĩ khả dụng |
| RoleController | `/role` | CRUD role |

---

## 6. Trạng thái & quy tắc nghiệp vụ quan trọng

| Thực thể | Trạng thái | Quy tắc |
|---|---|---|
| Appointment | AVAILABLE, LOCKED, BOOKED, COMPLETED, CLOSED | LOCKED 7 phút; chỉ bác sĩ sở hữu ca mới complete được; CLOSED là cuối |
| MedicalRecord | DRAFT, CONFIRMED, CANCELLED | Một appointment chỉ có 1 bệnh án; CONFIRMED sinh hóa đơn |
| Prescription | — | 1 bệnh án nhiều đơn; chi tiết gồm medicineName, quantity, instruction |
| TestResult | DRAFT, COMPLETED, VERIFIED, CANCELLED | Gắn với medical record + room (service request) |
| ServiceRequest | ORDERED→QUEUED→IN_PROGRESS→COMPLETED (+ON_HOLD, CANCELLED) | Cấm chuyển từ trạng thái cuối |
| Invoice | PENDING, AWAITING_CASH, PAID, PARTIAL, REFUNDED, CANCELLED, FAILED | Tổng tiền không âm; thanh toán từng phần cho phép |
| Payment | PENDING, SUCCESS, FAILED, REFUNDED | Gắn với invoice + method (CASH, TRANSFER…) |
| Doctor availability | AVAILABLE, BUSY, OFFLINE | Lưu ở `doctors.status`, dùng chung mọi thiết bị |
| Patient | UNVERIFIED, VERIFIED | Chỉ VERIFIED mới đặt lịch đầy đủ |
| User | ACTIVE, INACTIVE | INACTIVE không đăng nhập được |

---

## 7. Job chạy nền

| Job | Tần suất | Việc làm |
|---|---|---|
| `AppointmentScheduler.checkAndReleaseExpiredLockedSlots` | 15 giây | Giải phóng slot LOCKED quá 7 phút |
| `AppointmentScheduler` (cron 0h) | hằng ngày | Sinh slot 3 ngày tới, xóa slot hết hạn |
| `MBBankPollingScheduler` | khi có slot LOCKED | Quét giao dịch MBBank, xác nhận booking |
| `InvoicePollingScheduler` | 60 giây | Đối soát hóa đơn PENDING với giao dịch chuyển khoản |
| `AppointmentReminderService` | đặt trước 24h | Lưu lịch nhắc appointment trong Redis |

---

## 8. Dữ liệu test có sẵn

### 8.1 Tài khoản demo (seed bởi `HospitalBE/scripts/seed_doctor_demo.sql`)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Bác sĩ | `demo.doctor@hospital.com` | `Demo@123` |
| Bệnh nhân 1..4 | `demo.patient1..4@hospital.com` | `Demo@123` |

Bác sĩ demo: **Dr. Demo Cardiology**, khoa Cardiology, phòng `P102`, `AVAILABLE`.
Queue hôm nay (`BOOKED`, 17/11 khi chạy seed):

| Queue | Bệnh nhân | Giờ | Priority |
|---|---|---|---|
| 1 | Nguyen Van An | 08:00 | EMERGENCY |
| 2 | Tran Thi Binh | 08:30 | SCHEDULED |
| 3 | Le Hoang Cuong | 09:00 | PRIORITY |
| 4 | Pham Thu Dung | 13:00 | SCHEDULED |
| 5 | Tran Thi Binh | 13:30 | SCHEDULED |

Chạy lại: `sqlcmd -S "localhost\SQLEXPRESS" -E -C -d master -i HospitalBE\scripts\seed_doctor_demo.sql`
Xóa demo: `HospitalBE/scripts/rollback_demo_doctor_seed.sql`

### 8.2 Tài khoản có sẵn trong DB dev

- Admin: `admin@hospital.com`, `safari6703@gmail.com`
- Department Manager: `dm.test@hospital.com`, `dm.cardiology@hospital.com`
- Bệnh nhân: `bn.an@hospital.com`, `bn.binh@hospital.com`, `bn.cuong@hospital.com`, `bn.dung@hospital.com`
  (mật khẩu chung `$2a$10$jrwI4sRHJO6pnorDL2Ua0O7X67EoXfY0Nl7pLPxyhE4KU8BBl2Lb2`)
- **Chưa có tài khoản CASHIER** → cần tạo qua Admin (`POST /cashier`) hoặc import Excel.

### 8.3 Danh mục có sẵn

6 khoa (Pediatrics, General Medicine, Cardiology, Neurology, Dermatology, Orthopedics),
11 phòng, 21 dịch vụ, 3 ca trực (Sáng 07–12, Chiều 13–17, Đêm 17–07),
54 phân công lịch, 3 hồ sơ bệnh án, 1 hóa đơn.

---

## 9. Cách chạy môi trường test

```powershell
# 1. Backend
cd HospitalBE
.\mvnw.cmd spring-boot:run          # cần SQL Server + Redis đang chạy

# 2. Frontend
cd hospital-fe
npm install
npm run dev                          # http://localhost:3000

# 3. (tuỳ chọn) nạp lại dữ liệu demo
sqlcmd -S "localhost\SQLEXPRESS" -E -C -d master -i HospitalBE\scripts\seed_doctor_demo.sql
```

`.env.local` của FE: `NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1`.

Flyway tự chạy migration `V1..V9` khi BE khởi động (`baseline-on-migrate`, idempotent).

---

## 10. Checklist kiểm thử

### 10.1 Xác thực
- [ ] Đăng nhập đúng → nhận OTP → verify → vào đúng dashboard theo role
- [ ] Sai mật khẩu → 404/400 kèm message rõ ràng
- [ ] OTP sai/hết hạn (sau 5 phút) → báo lỗi
- [ ] Refresh token khi access token hết hạn → tự động, không mất phiên
- [ ] Truy cập URL của role khác → `/forbidden`
- [ ] Chưa đăng nhập → chuyển `/login?next=...`
- [ ] Đăng ký KYC bằng ảnh CCCD → OCR trả thông tin đúng

### 10.2 Đặt lịch
- [ ] Chọn khoa → bác sĩ → giờ → thanh toán → có appointment `BOOKED`
- [ ] Hai tài khoản bấm cùng slot → chỉ 1 thành công, còn lại báo slot đã khóa
- [ ] Không thanh toán quá 7 phút → slot tự mở lại (chờ ~15–30 giây sau mốc 7 phút)
- [ ] Hủy lịch trước giờ khám → slot về AVAILABLE
- [ ] Chọn ngày ngoài 3 ngày tới → không có slot

### 10.3 Khám bệnh
- [ ] Dashboard hiển thị đúng tên bác sĩ, số queue, priority badges
- [ ] Call Next mở đúng trang consultation của ticket
- [ ] Lưu nháp bệnh án → status DRAFT
- [ ] Kê đơn + chỉ định xét nghiệm → lưu thành công
- [ ] Sign & Complete → record CONFIRMED, appointment COMPLETED, hóa đơn PENDING sinh tự động
- [ ] Dashboard chuyển ticket từ Waiting → Completed
- [ ] Đổi Shift Status → giữ nguyên sau reload / mở tab khác
- [ ] Service queue: Start → Complete cập nhật trạng thái chỉ định

### 10.4 Thanh toán
- [ ] Bệnh nhân thấy hóa đơn PENDING ở `/patient/billing`
- [ ] Chọn chuyển khoản → hiện QR đúng số tiền/nội dung
- [ ] Thu ngân thu tiền mặt → invoice PAID, payment SUCCESS
- [ ] Thanh toán thiếu → PARTIAL; đủ → PAID
- [ ] Đóng ca khám → appointment CLOSED, không đóng lần 2 được

### 10.5 Quản trị
- [ ] CRUD khoa/dịch vụ/phòng/ca trực thành công, validate bắt buộc
- [ ] Import Excel doctor: file sai → hiện danh sách lỗi theo dòng; file đúng → bác sĩ mới xuất hiện
- [ ] Import file không phải `.xlsx` → bị chặn ngay trên UI
- [ ] Sinh lịch tháng → phân công xuất hiện ở `/admin/schedule-management`
- [ ] Export CSV bệnh nhân/thanh toán mở được bằng Excel
- [ ] Quản lý khoa chỉ thấy bác sĩ/lịch thuộc khoa mình

### 10.6 Chat
- [ ] Bệnh nhân tạo hội thoại với bác sĩ → bác sĩ thấy trong danh sách
- [ ] Gửi/nhận tin nhắn thời gian thực, có trạng thái typing và đã đọc
- [ ] Đóng tab → trạng thái online chuyển offline

### 10.7 Bảo mật & biên
- [ ] Bác sĩ không xem được dữ liệu bệnh nhân không thuộc ca của mình
- [ ] Không thể confirm bệnh án đã CANCELLED
- [ ] Không thể complete appointment của bác sĩ khác
- [ ] API public (`/auth`, `/patients`, `/appointments`) trả 401/403 đúng chỗ cần token
- [ ] Upload sai định dạng ảnh → báo lỗi

---

## 11. Điểm cần lưu ý khi test (giới hạn hiện tại)

| Khu vực | Trạng thái |
|---|---|
| Doctor workspace (queue, dashboard, appointments, patients, consultation, profile) | **Đã dùng dữ liệu thật** |
| Patient: đặt lịch, hồ sơ, hóa đơn, chat, bệnh án | Dữ liệu thật |
| `/patient/queue` và `/patient/notifications` | **Vẫn dùng mock/localStorage** |
| Trang Patients của bác sĩ | Chưa có dữ liệu dị ứng từ BE (hiển thị thông báo) |
| Danh mục ICD-10/thuốc/xét nghiệm trên màn khám | Đọc từ JSON tĩnh `/public/catalogs` (chưa có API catalog) |
| Danh mục `appointment.service.ts` (getDepartments… một phần) | Còn nhánh mock fallback |
| CASHIER | Chưa có tài khoản seed, phải tạo qua Admin |

---

## 12. Lỗi thường gặp & cách xử lý nhanh

| Hiện tượng | Nguyên nhân / cách xử lý |
|---|---|
| `Unable to connect to the remote server` (8080) | BE chưa chạy → `.\mvnw.cmd spring-boot:run` |
| 401 liên tục rồi về `/login` | Refresh token hết hạn → đăng nhập lại |
| OTP không tới email | Kiểm tra cấu hình mail; hoặc đọc Redis `OTP:<email>` |
| Slot không mở lại sau 7 phút | Kiểm tra Redis đang chạy (scheduler dựa trên Redis) |
| Queue trống | Bác sĩ không có appointment hôm nay → chạy seed demo |
| Port 3000/8080 bận | Tắt process cũ hoặc đổi cổng |
