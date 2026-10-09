Project Structure (307 files):

|-- app
|   |-- (auth)
|   |   |-- login
|   |   |   `-- page.tsx (tsx, 3 symbols)
|   |   `-- register
|   |       |-- kyc
|   |       |   |-- details
|   |       |   |   `-- page.tsx (tsx, 3 symbols)
|   |       |   |-- scan
|   |       |   |   `-- page.tsx (tsx, 4 symbols)
|   |       |   `-- page.tsx (tsx, 3 symbols)
|   |       `-- page.tsx (tsx, 3 symbols)
|   |-- (landing)
|   |   `-- page.tsx (tsx, 36 symbols)
|   |-- (protected)
|   |   |-- admin
|   |   |   |-- (dashboard)
|   |   |   |   `-- page.tsx (tsx, 17 symbols)
|   |   |   |-- appointments
|   |   |   |   `-- page.tsx (tsx, 12 symbols)
|   |   |   |-- departments
|   |   |   |   `-- page.tsx (tsx, 13 symbols)
|   |   |   |-- doctor-management
|   |   |   |   |-- [id]
|   |   |   |   |   `-- page.tsx (tsx, 20 symbols)
|   |   |   |   `-- page.tsx (tsx, 16 symbols)
|   |   |   |-- patient-management
|   |   |   |   |-- [id]
|   |   |   |   |   `-- page.tsx (tsx, 21 symbols)
|   |   |   |   `-- page.tsx (tsx, 13 symbols)
|   |   |   |-- payment-management
|   |   |   |   `-- page.tsx (tsx, 14 symbols)
|   |   |   |-- room-management
|   |   |   |   `-- page.tsx (tsx, 16 symbols)
|   |   |   |-- schedule-management
|   |   |   |   `-- page.tsx (tsx, 12 symbols)
|   |   |   `-- layout.tsx (tsx, 4 symbols)
|   |   |-- cashier
|   |   |   |-- (dashboard)
|   |   |   |   `-- page.tsx (tsx, 14 symbols)
|   |   |   |-- invoice-management
|   |   |   |   |-- [id]
|   |   |   |   |   |-- update
|   |   |   |   |   |   `-- page.tsx (tsx, 1 symbols)
|   |   |   |   |   `-- page.tsx (tsx, 15 symbols)
|   |   |   |   |-- create
|   |   |   |   |   `-- page.tsx (tsx, 12 symbols)
|   |   |   |   `-- page.tsx (tsx, 13 symbols)
|   |   |   |-- patient-management
|   |   |   |   |-- [id]
|   |   |   |   |   `-- page.tsx (tsx, 21 symbols)
|   |   |   |   `-- page.tsx (tsx, 13 symbols)
|   |   |   `-- layout.tsx (tsx, 4 symbols)
|   |   |-- department-manager
|   |   |   |-- (dashboard)
|   |   |   |   `-- page.tsx (tsx, 14 symbols)
|   |   |   |-- doctor-management
|   |   |   |   |-- [id]
|   |   |   |   |   `-- page.tsx (tsx, 20 symbols)
|   |   |   |   `-- page.tsx (tsx, 16 symbols)
|   |   |   |-- patient-management
|   |   |   |   |-- [id]
|   |   |   |   |   `-- page.tsx (tsx, 21 symbols)
|   |   |   |   `-- page.tsx (tsx, 13 symbols)
|   |   |   `-- layout.tsx (tsx, 4 symbols)
|   |   |-- doctor
|   |   |   |-- appointments
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- chat
|   |   |   |   `-- page.tsx (tsx, 7 symbols)
|   |   |   |-- consultation
|   |   |   |   |-- [ticketId]
|   |   |   |   |   `-- page.tsx (tsx, 11 symbols)
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- dashboard
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- patients
|   |   |   |   `-- page.tsx (tsx, 7 symbols)
|   |   |   |-- profile
|   |   |   |   `-- page.tsx (tsx, 7 symbols)
|   |   |   |-- queue
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   `-- layout.tsx (tsx, 9 symbols)
|   |   |-- patient
|   |   |   |-- appointments
|   |   |   |   |-- booking
|   |   |   |   |   `-- page.tsx (tsx, 16 symbols)
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- billing
|   |   |   |   |-- [invoiceId]
|   |   |   |   |   `-- page.tsx (tsx, 10 symbols)
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- chat
|   |   |   |   `-- page.tsx (tsx, 7 symbols)
|   |   |   |-- dashboard
|   |   |   |   `-- page.tsx (tsx, 9 symbols)
|   |   |   |-- notifications
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- profile
|   |   |   |   `-- page.tsx (tsx, 7 symbols)
|   |   |   |-- queue
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- records
|   |   |   |   |-- [id]
|   |   |   |   |   `-- page.tsx (tsx, 9 symbols)
|   |   |   |   `-- page.tsx (tsx, 8 symbols)
|   |   |   |-- layout.tsx (tsx, 7 symbols)
|   |   |   `-- page.tsx (tsx, 4 symbols)
|   |   `-- layout.tsx (tsx, 3 symbols)
|   |-- api
|   |   |-- auth
|   |   |   |-- kyc
|   |   |   |   `-- route.ts (typescript, 3 symbols)
|   |   |   |-- register
|   |   |   |   `-- route.ts (typescript, 3 symbols)
|   |   |   `-- verify-otp
|   |   |       `-- route.ts (typescript, 3 symbols)
|   |   `-- patient
|   |       `-- ocr
|   |           `-- route.ts (typescript, 3 symbols)
|   |-- forbidden
|   |   `-- page.tsx (tsx, 1 symbols)
|   |-- error.tsx (tsx, 4 symbols)
|   |-- layout.tsx (tsx, 9 symbols)
|   |-- not-found.tsx (tsx, 3 symbols)
|   `-- providers.tsx (tsx, 5 symbols)
|-- components
|   |-- auth
|   |   |-- layout
|   |   |   |-- DashboardHeader.tsx (tsx, 9 symbols)
|   |   |   |-- Footer.tsx (tsx, 4 symbols)
|   |   |   |-- RightSidebar.tsx (tsx, 8 symbols)
|   |   |   `-- Sidebar.tsx (tsx, 12 symbols)
|   |   |-- auth-guard.tsx (tsx, 7 symbols)
|   |   `-- role-guard.tsx (tsx, 7 symbols)
|   |-- cashier
|   |   `-- layout
|   |       |-- Footer.tsx (tsx, 4 symbols)
|   |       |-- Header.tsx (tsx, 9 symbols)
|   |       `-- Sidebar.tsx (tsx, 11 symbols)
|   |-- department-manager
|   |   `-- layout
|   |       |-- Footer.tsx (tsx, 4 symbols)
|   |       |-- Header.tsx (tsx, 9 symbols)
|   |       `-- Sidebar.tsx (tsx, 11 symbols)
|   |-- doctor
|   |   `-- layout
|   |       |-- DoctorHeader.tsx (tsx, 7 symbols)
|   |       `-- DoctorSidebar.tsx (tsx, 9 symbols)
|   |-- doctors
|   |   |-- AddDoctorModal.tsx (tsx, 6 symbols)
|   |   |-- AppointmentScheduleWidget.tsx (tsx, 6 symbols)
|   |   |-- AssignPatientModal.tsx (tsx, 6 symbols)
|   |   |-- DepartmentFilterTabs.tsx (tsx, 4 symbols)
|   |   |-- DoctorAboutCard.tsx (tsx, 6 symbols)
|   |   |-- DoctorCard.tsx (tsx, 8 symbols)
|   |   |-- DoctorFeedbackList.tsx (tsx, 6 symbols)
|   |   |-- DoctorPatientsTable.tsx (tsx, 6 symbols)
|   |   |-- DoctorPerformanceGauge.tsx (tsx, 5 symbols)
|   |   |-- DoctorProfileHero.tsx (tsx, 6 symbols)
|   |   |-- DoctorStatTile.tsx (tsx, 5 symbols)
|   |   |-- DoctorToolbar.tsx (tsx, 6 symbols)
|   |   `-- PatientOverviewChart.tsx (tsx, 6 symbols)
|   |-- patient
|   |   `-- layout
|   |       |-- PatientBottomNav.tsx (tsx, 6 symbols)
|   |       |-- PatientHeader.tsx (tsx, 13 symbols)
|   |       |-- PatientNavbar.tsx (tsx, 8 symbols)
|   |       `-- PatientSidebar.tsx (tsx, 11 symbols)
|   |-- types
|   |   `-- ApiResponse.ts (typescript, 2 symbols)
|   `-- ui
|       |-- avatar.tsx (tsx, 10 symbols)
|       |-- badge.tsx (tsx, 7 symbols)
|       |-- button.tsx (tsx, 6 symbols)
|       |-- calendar.tsx (tsx, 8 symbols)
|       |-- card.tsx (tsx, 10 symbols)
|       |-- checkbox.tsx (tsx, 5 symbols)
|       |-- dialog.tsx (tsx, 16 symbols)
|       |-- dropdown-menu.tsx (tsx, 20 symbols)
|       |-- input.tsx (tsx, 5 symbols)
|       |-- popover.tsx (tsx, 10 symbols)
|       |-- select.tsx (tsx, 15 symbols)
|       |-- sheet.tsx (tsx, 16 symbols)
|       |-- table.tsx (tsx, 11 symbols)
|       |-- tabs.tsx (tsx, 9 symbols)
|       `-- tooltip.tsx (tsx, 7 symbols)
|-- config
|   |-- navigation.ts (typescript, 4 symbols)
|   `-- route.ts (typescript, 4 symbols)
|-- features
|   |-- admin
|   |   |-- components
|   |   |   |-- appointments
|   |   |   |   |-- AppointmentsTable.tsx (tsx, 14 symbols)
|   |   |   |   |-- AppointmentStatCard.tsx (tsx, 8 symbols)
|   |   |   |   |-- AppointmentStats.tsx (tsx, 6 symbols)
|   |   |   |   |-- AppointmentStatusBadge.tsx (tsx, 6 symbols)
|   |   |   |   |-- AppointmentTrendsChart.tsx (tsx, 7 symbols)
|   |   |   |   `-- AppointmentTypeChart.tsx (tsx, 7 symbols)
|   |   |   |-- calendar
|   |   |   |   |-- CalendarGrid.tsx (tsx, 9 symbols)
|   |   |   |   |-- CalendarToolbar.tsx (tsx, 10 symbols)
|   |   |   |   |-- NewScheduleDialog.tsx (tsx, 9 symbols)
|   |   |   |   |-- ScheduleCard.tsx (tsx, 7 symbols)
|   |   |   |   `-- ScheduleDetailDialog.tsx (tsx, 8 symbols)
|   |   |   |-- dashboard
|   |   |   |   |-- Agenda.tsx (tsx, 5 symbols)
|   |   |   |   |-- AppointmentTable.tsx (tsx, 8 symbols)
|   |   |   |   |-- DepartmentChart.tsx (tsx, 6 symbols)
|   |   |   |   |-- DoctorSchedule.tsx (tsx, 6 symbols)
|   |   |   |   |-- MiniCalendar.tsx (tsx, 7 symbols)
|   |   |   |   |-- PatientAgeChart.tsx (tsx, 6 symbols)
|   |   |   |   |-- RecentActivity.tsx (tsx, 7 symbols)
|   |   |   |   |-- ReportsPanel.tsx (tsx, 8 symbols)
|   |   |   |   |-- RevenueChart.tsx (tsx, 6 symbols)
|   |   |   |   `-- StatCard.tsx (tsx, 7 symbols)
|   |   |   |-- departments
|   |   |   |   |-- DepartmentCard.tsx (tsx, 9 symbols)
|   |   |   |   |-- DepartmentGrid.tsx (tsx, 6 symbols)
|   |   |   |   |-- DepartmentSummaryCards.tsx (tsx, 7 symbols)
|   |   |   |   |-- DepartmentToolbar.tsx (tsx, 10 symbols)
|   |   |   |   |-- StaffAvatarGroup.tsx (tsx, 6 symbols)
|   |   |   |   `-- StaffBreakdownChart.tsx (tsx, 6 symbols)
|   |   |   |-- patients
|   |   |   |   |-- BloodPressureChart.tsx (tsx, 6 symbols)
|   |   |   |   |-- HealthReportsList.tsx (tsx, 6 symbols)
|   |   |   |   |-- MedicalInfoSection.tsx (tsx, 6 symbols)
|   |   |   |   |-- PatientAppointmentsTable.tsx (tsx, 8 symbols)
|   |   |   |   |-- PatientDigitalCard.tsx (tsx, 6 symbols)
|   |   |   |   |-- PatientNoteCard.tsx (tsx, 6 symbols)
|   |   |   |   |-- PatientProfileHeader.tsx (tsx, 7 symbols)
|   |   |   |   |-- PatientsTable.tsx (tsx, 10 symbols)
|   |   |   |   |-- PatientsTableToolbar.tsx (tsx, 6 symbols)
|   |   |   |   |-- PatientStatusBadge.tsx (tsx, 6 symbols)
|   |   |   |   |-- PatientVitalsCards.tsx (tsx, 6 symbols)
|   |   |   |   `-- PrescriptionTable.tsx (tsx, 7 symbols)
|   |   |   |-- payments
|   |   |   |   |-- PaymentMethodBadge.tsx (tsx, 7 symbols)
|   |   |   |   |-- PaymentStatusBadge.tsx (tsx, 6 symbols)
|   |   |   |   |-- PaymentStatusBreakdown.tsx (tsx, 5 symbols)
|   |   |   |   |-- PaymentSummaryCards.tsx (tsx, 7 symbols)
|   |   |   |   |-- PaymentTableToolbar.tsx (tsx, 12 symbols)
|   |   |   |   |-- RevenueByDepartmentChart.tsx (tsx, 7 symbols)
|   |   |   |   `-- TransactionsTable.tsx (tsx, 8 symbols)
|   |   |   `-- room-management
|   |   |       |-- RoomCard.tsx (tsx, 7 symbols)
|   |   |       |-- RoomDetailModal.tsx (tsx, 9 symbols)
|   |   |       |-- RoomGrid.tsx (tsx, 6 symbols)
|   |   |       |-- RoomStatsCards.tsx (tsx, 6 symbols)
|   |   |       |-- RoomTable.tsx (tsx, 8 symbols)
|   |   |       |-- RoomToolbar.tsx (tsx, 7 symbols)
|   |   |       `-- RoomTypeOverview.tsx (tsx, 8 symbols)
|   |   |-- data
|   |   |   |-- mock
|   |   |   |   |-- appointment-stats.ts (typescript, 5 symbols)
|   |   |   |   |-- appointments.ts (typescript, 3 symbols)
|   |   |   |   |-- calendar.ts (typescript, 4 symbols)
|   |   |   |   |-- departments.ts (typescript, 5 symbols)
|   |   |   |   |-- doctors.ts (typescript, 4 symbols)
|   |   |   |   |-- patients.ts (typescript, 4 symbols)
|   |   |   |   `-- payments.ts (typescript, 6 symbols)
|   |   |   |-- activities.ts (typescript, 4 symbols)
|   |   |   |-- appointments.ts (typescript, 3 symbols)
|   |   |   |-- dashboard.ts (typescript, 6 symbols)
|   |   |   |-- doctors.ts (typescript, 4 symbols)
|   |   |   |-- reports.ts (typescript, 3 symbols)
|   |   |   `-- rooms.ts (typescript, 7 symbols)
|   |   |-- hooks
|   |   |   |-- useAppointments.ts (typescript, 8 symbols)
|   |   |   |-- useCalendar.ts (typescript, 6 symbols)
|   |   |   |-- useDepartments.ts (typescript, 7 symbols)
|   |   |   |-- useDoctors.ts (typescript, 5 symbols)
|   |   |   |-- useLogin.ts (typescript, 6 symbols)
|   |   |   |-- usePatients.ts (typescript, 5 symbols)
|   |   |   `-- usePayments.ts (typescript, 7 symbols)
|   |   |-- services
|   |   |   |-- appointment.service.ts (typescript, 11 symbols)
|   |   |   |-- auth.service.ts (typescript, 5 symbols)
|   |   |   |-- department.service.ts (typescript, 7 symbols)
|   |   |   |-- doctor.service.ts (typescript, 7 symbols)
|   |   |   |-- patient.service.ts (typescript, 5 symbols)
|   |   |   `-- payment.service.ts (typescript, 9 symbols)
|   |   `-- types
|   |       |-- appointment.ts (typescript, 7 symbols)
|   |       |-- auth.ts (typescript, 4 symbols)
|   |       |-- calendar.ts (typescript, 5 symbols)
|   |       |-- department.ts (typescript, 5 symbols)
|   |       |-- doctor.ts (typescript, 7 symbols)
|   |       |-- index.ts (typescript, 12 symbols)
|   |       |-- patient.ts (typescript, 12 symbols)
|   |       |-- payment.ts (typescript, 7 symbols)
|   |       `-- room.ts (typescript, 9 symbols)
|   |-- auth
|   |   |-- components
|   |   |   |-- login
|   |   |   |   |-- LoginBrand.tsx (tsx, 4 symbols)
|   |   |   |   |-- LoginForm.tsx (tsx, 12 symbols)
|   |   |   |   |-- LoginImagePanel.tsx (tsx, 6 symbols)
|   |   |   |   |-- LoginPage.tsx (tsx, 5 symbols)
|   |   |   |   |-- PasswordInput.tsx (tsx, 7 symbols)
|   |   |   |   `-- SocialLoginButton.tsx (tsx, 5 symbols)
|   |   |   `-- register
|   |   |       |-- kyc
|   |   |       |   |-- details
|   |   |       |   |   |-- KycDetailsPage.tsx (tsx, 4 symbols)
|   |   |       |   |   `-- KycForm.tsx (tsx, 14 symbols)
|   |   |       |   |-- scan
|   |   |       |   |   |-- KycScanPage.tsx (tsx, 3 symbols)
|   |   |       |   |   `-- OcrScanner.tsx (tsx, 9 symbols)
|   |   |       |   `-- KycSelectionPage.tsx (tsx, 9 symbols)
|   |   |       |-- OtpModal.tsx (tsx, 9 symbols)
|   |   |       |-- RegisterBrand.tsx (tsx, 4 symbols)
|   |   |       |-- RegisterForm.tsx (tsx, 13 symbols)
|   |   |       `-- RegisterPage.tsx (tsx, 5 symbols)
|   |   |-- hooks
|   |   |   |-- use-current-user.ts (typescript, 6 symbols)
|   |   |   `-- use-login.ts (typescript, 1 symbols)
|   |   |-- services
|   |   |   `-- auth.service.ts (typescript, 8 symbols)
|   |   `-- types
|   |       `-- auth.ts (typescript, 11 symbols)
|   |-- cashier
|   |   |-- components
|   |   |   |-- dashboard
|   |   |   |   |-- CollectionOverviewChart.tsx (tsx, 5 symbols)
|   |   |   |   |-- DashboardQuickActions.tsx (tsx, 4 symbols)
|   |   |   |   |-- DashboardStats.tsx (tsx, 5 symbols)
|   |   |   |   |-- PaymentMethodsChart.tsx (tsx, 5 symbols)
|   |   |   |   |-- RecentInvoicesTable.tsx (tsx, 5 symbols)
|   |   |   |   `-- TrendingServicesTable.tsx (tsx, 4 symbols)
|   |   |   |-- invoices
|   |   |   |   |-- create
|   |   |   |   |   |-- InvoiceItemsCard.tsx (tsx, 6 symbols)
|   |   |   |   |   `-- PatientInformationCard.tsx (tsx, 5 symbols)
|   |   |   |   |-- detail
|   |   |   |   |   |-- BillSummaryCard.tsx (tsx, 5 symbols)
|   |   |   |   |   |-- InvoiceSummaryCard.tsx (tsx, 5 symbols)
|   |   |   |   |   |-- PatientInfoCard.tsx (tsx, 6 symbols)
|   |   |   |   |   |-- PaymentDetailsCard.tsx (tsx, 5 symbols)
|   |   |   |   |   `-- PaymentTimelineCard.tsx (tsx, 6 symbols)
|   |   |   |   |-- InvoiceFilters.tsx (tsx, 5 symbols)
|   |   |   |   |-- InvoiceHeader.tsx (tsx, 3 symbols)
|   |   |   |   |-- InvoiceStatusBadge.tsx (tsx, 4 symbols)
|   |   |   |   `-- InvoiceTable.tsx (tsx, 7 symbols)
|   |   |   `-- patients
|   |   |       |-- BloodPressureChart.tsx (tsx, 6 symbols)
|   |   |       |-- HealthReportsList.tsx (tsx, 6 symbols)
|   |   |       |-- MedicalInfoSection.tsx (tsx, 6 symbols)
|   |   |       |-- PatientAppointmentsTable.tsx (tsx, 8 symbols)
|   |   |       |-- PatientDigitalCard.tsx (tsx, 6 symbols)
|   |   |       |-- PatientNoteCard.tsx (tsx, 6 symbols)
|   |   |       |-- PatientProfileHeader.tsx (tsx, 7 symbols)
|   |   |       |-- PatientsTable.tsx (tsx, 10 symbols)
|   |   |       |-- PatientsTableToolbar.tsx (tsx, 6 symbols)
|   |   |       |-- PatientStatusBadge.tsx (tsx, 6 symbols)
|   |   |       |-- PatientVitalsCards.tsx (tsx, 6 symbols)
|   |   |       `-- PrescriptionTable.tsx (tsx, 7 symbols)
|   |   |-- data
|   |   |   `-- mock
|   |   |       |-- dashboard.ts (typescript, 7 symbols)
|   |   |       `-- invoices.ts (typescript, 3 symbols)
|   |   |-- hooks
|   |   |   |-- useCreateInvoice.ts (typescript, 4 symbols)
|   |   |   |-- useDashboard.ts (typescript, 5 symbols)
|   |   |   |-- useInvoiceDetail.ts (typescript, 4 symbols)
|   |   |   `-- useInvoices.ts (typescript, 5 symbols)
|   |   |-- services
|   |   |   |-- dashboard.service.ts (typescript, 4 symbols)
|   |   |   `-- invoice.service.ts (typescript, 5 symbols)
|   |   `-- types
|   |       |-- create-invoice.ts (typescript, 3 symbols)
|   |       |-- dashboard.ts (typescript, 7 symbols)
|   |       |-- invoice-detail.ts (typescript, 5 symbols)
|   |       `-- invoice.ts (typescript, 4 symbols)
|   |-- department-manager
|   |   |-- doctors
|   |   |   |-- AddDoctorModal.tsx (tsx, 6 symbols)
|   |   |   |-- AppointmentScheduleWidget.tsx (tsx, 6 symbols)
|   |   |   |-- AssignPatientModal.tsx (tsx, 6 symbols)
|   |   |   |-- DepartmentFilterTabs.tsx (tsx, 4 symbols)
|   |   |   |-- DoctorAboutCard.tsx (tsx, 6 symbols)
|   |   |   |-- DoctorCard.tsx (tsx, 8 symbols)
|   |   |   |-- DoctorFeedbackList.tsx (tsx, 6 symbols)
|   |   |   |-- DoctorPatientsTable.tsx (tsx, 6 symbols)
|   |   |   |-- DoctorPerformanceGauge.tsx (tsx, 5 symbols)
|   |   |   |-- DoctorProfileHero.tsx (tsx, 6 symbols)
|   |   |   |-- DoctorStatTile.tsx (tsx, 5 symbols)
|   |   |   |-- DoctorToolbar.tsx (tsx, 6 symbols)
|   |   |   `-- PatientOverviewChart.tsx (tsx, 6 symbols)
|   |   `-- patients
|   |       |-- BloodPressureChart.tsx (tsx, 6 symbols)
|   |       |-- HealthReportsList.tsx (tsx, 6 symbols)
|   |       |-- MedicalInfoSection.tsx (tsx, 6 symbols)
|   |       |-- PatientAppointmentsTable.tsx (tsx, 8 symbols)
|   |       |-- PatientDigitalCard.tsx (tsx, 6 symbols)
|   |       |-- PatientNoteCard.tsx (tsx, 6 symbols)
|   |       |-- PatientProfileHeader.tsx (tsx, 7 symbols)
|   |       |-- PatientsTable.tsx (tsx, 10 symbols)
|   |       |-- PatientsTableToolbar.tsx (tsx, 6 symbols)
|   |       |-- PatientStatusBadge.tsx (tsx, 6 symbols)
|   |       |-- PatientVitalsCards.tsx (tsx, 6 symbols)
|   |       `-- PrescriptionTable.tsx (tsx, 7 symbols)
|   |-- doctor
|   |   |-- data
|   |   |   `-- mockDoctorData.ts (typescript, 9 symbols)
|   |   |-- services
|   |   |   `-- doctorService.ts (typescript, 21 symbols)
|   |   `-- types
|   |       `-- index.ts (typescript, 16 symbols)
|   `-- patient
|       |-- components
|       |   |-- booking
|       |   |   |-- DepartmentPicker.tsx (tsx, 7 symbols)
|       |   |   |-- DoctorPicker.tsx (tsx, 6 symbols)
|       |   |   |-- ServicePicker.tsx (tsx, 6 symbols)
|       |   |   `-- TimeSlotPicker.tsx (tsx, 6 symbols)
|       |   `-- payment
|       |       `-- QRPaymentModal.tsx (tsx, 5 symbols)
|       |-- data
|       |   `-- mockData.ts (typescript, 14 symbols)
|       |-- services
|       |   `-- patientService.ts (typescript, 28 symbols)
|       `-- types
|           `-- index.ts (typescript, 21 symbols)
|-- lib
|   |-- schemas
|   |   `-- auth.ts (typescript, 8 symbols)
|   |-- stores
|   |   `-- useKycStore.ts (typescript, 7 symbols)
|   |-- axios.ts (typescript, 10 symbols)
|   |-- query-client.ts (typescript, 3 symbols)
|   |-- token-manager.ts (typescript, 10 symbols)
|   `-- utils.ts (typescript, 1 symbols)
|-- public
|   `-- image.ts (typescript, 2 symbols)
|-- stores
|   `-- auth-store.ts (typescript, 7 symbols)
|-- eslint.config.mjs (javascript, 5 symbols)
|-- next.config.ts (typescript, 3 symbols)
`-- postcss.config.mjs (javascript, 2 symbols)