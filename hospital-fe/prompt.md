# Hospital Management Dashboard — Frontend UI Implementation Prompt

## Role

You are a senior frontend engineer and UI/UX implementation agent.

Build a production-quality **Hospital Management System frontend** using the existing Next.js project. The backend is **not implemented yet**, so use **mock data** for all dashboard data and interactions. The code must be structured so that mock data can later be replaced by real API calls without rewriting the UI.

A reference screenshot is provided in the conversation. Treat it as the primary visual reference.

---

# 1. Main Objective

Recreate the provided Hospital Management Dashboard UI as closely as practical.

The dashboard should have:

- A fixed left sidebar
- A top header
- A main dashboard content area
- A right sidebar containing calendar, agenda, doctors' schedule, and recent activity
- Responsive behavior for desktop, tablet, and mobile
- Reusable components
- Mock data only for now
- Clean TypeScript
- Consistent spacing, typography, borders, shadows, colors, and rounded corners

Do **not** build a backend.
Do **not** create database models.
Do **not** implement real authentication or API integration yet.

---

# 2. Existing Technology

Assume the project uses:

- Next.js
- TypeScript
- Tailwind CSS
- App Router
- shadcn/ui / Base UI
- Nova preset
- Lucide icons

Use the existing project's configuration instead of replacing it.

For icons, use:

```tsx
lucide-react
```

For charts, use:

```text
recharts
```

For dates, use:

```text
date-fns
```

If these packages are already installed, reuse them.

Do not introduce another large UI framework such as Material UI, Ant Design, or Chakra UI.

---

# 3. Visual Direction

The reference design is a modern healthcare SaaS dashboard.

### Overall style

- Clean
- Minimal
- Professional
- Healthcare-oriented
- Light theme
- White cards
- Very light gray/blue-gray page background
- Teal/turquoise primary accent
- Dark navy text
- Subtle borders
- Soft shadows
- Medium/large border radius
- Compact but readable information density

Avoid:

- Excessive gradients
- Heavy shadows
- Strong saturated colors
- Excessively large text
- Glassmorphism
- Unnecessary animations
- Generic admin-dashboard styling that does not resemble the reference

---

# 4. Page Layout

Desktop layout should approximately follow:

```text
┌──────────────────┬───────────────────────────────────────────────┬─────────────────────┐
│                  │ Header                                        │                     │
│                  ├───────────────────────────────────────────────┤                     │
│                  │                                               │                     │
│    Sidebar       │ Main Dashboard Content                        │ Right Sidebar       │
│                  │                                               │                     │
│                  │                                               │                     │
│                  │                                               │                     │
│                  │                                               │                     │
│                  │                                               │                     │
└──────────────────┴───────────────────────────────────────────────┴─────────────────────┘
```

The left sidebar and right sidebar should remain visually distinct from the main content.

On smaller screens:

- Collapse or hide the left sidebar behind a menu button.
- Move the right sidebar below the main dashboard content.
- Prevent horizontal scrolling.
- Cards should stack naturally.
- Tables should support horizontal scrolling when necessary.

---

# 5. Left Sidebar

Create a reusable `Sidebar` component.

### Header

Show:

- Small circular teal logo/avatar with the letter `M`
- Brand name: `Medlink`

### Navigation

Use Lucide icons.

Navigation items:

```text
Dashboard
Appointments
Patients
Doctors
Departments
Calendar
Inventory
Messages
Payment
```

The Dashboard item is active.

Active state should resemble the reference:

- Teal background
- White text
- Rounded pill/card shape
- Teal icon

Inactive state:

- Gray/dark-gray text
- Subtle icon
- Transparent background

### Bottom section

Create an upgrade card:

```text
★ Upgrade to Pro

Unlock premium features &
enhance your IM experience!

Upgrade Now
```

Below it:

```text
Sign Out
```

The upgrade card is visual/mock only.

---

# 6. Top Header

Create a reusable `DashboardHeader`.

Left side:

```text
Dashboard
Hello James, welcome back!
```

Center:

Search input:

```text
Search anything
```

Use a search icon.

Right side:

- Notification bell
- Small notification indicator
- Settings icon
- User avatar
- User name: `James Curtis`
- Role: `Admin`

Keep the header clean and close to the screenshot.

---

# 7. Main Dashboard

Create a reusable dashboard page composed of independent sections.

Suggested structure:

```text
DashboardPage
├── DashboardHeader
├── StatsGrid
├── AnalyticsGrid
│   ├── PatientAgeChart
│   └── PatientDepartmentChart
├── SecondaryGrid
│   ├── RevenueChart
│   └── ReportsPanel
└── PatientAppointmentTable
```

---

# 8. Statistics Cards

Create three reusable `StatCard` components.

### Card 1

```text
OVERALL VISITORS

24,580

↗ +12% vs. yesterday
```

Icon: users/patients.

### Card 2

```text
TOTAL PATIENTS

8,340

↗ +1.5% vs. last week
```

Icon: user-plus/patient.

### Card 3

```text
APPOINTMENTS

1,275

↗ +8% vs. yesterday
```

Icon: calendar.

Each card should have:

- White background
- Border
- Soft shadow
- Rounded corners
- Small uppercase label
- Large number
- Green/teal positive trend
- Icon inside a light teal circular/square container

Make the component data-driven.

Example conceptual data:

```ts
const stats = [
  {
    title: "Overall Visitors",
    value: "24,580",
    change: "+12%",
    comparison: "vs. yesterday",
  },
  ...
]
```

---

# 9. Patient by Age Stages Chart

Create a card titled:

```text
Patient by Age Stages
```

Show:

```text
Total Patients

465
```

Legend:

```text
Children
Teens
Adults
```

Create a grouped bar chart for:

```text
Mon
Tue
Wed
Thu
Fri
Sat
Sun
```

Use mock values.

The chart should visually resemble the reference:

- Three bars per day
- Thin grid lines
- Minimal axes
- Rounded bars if supported
- Teal/light-teal/dark accent tones
- Responsive width

Top-right filter:

```text
This Week
```

It can be a dropdown, but changing it only needs to update mock data.

---

# 10. Patient by Departments Chart

Create a card titled:

```text
Patient by Departments
```

Use a donut chart.

Center:

```text
All Patients

8,340
```

Departments:

```text
General Medicine     2,140
Pediatrics           1,620
Cardiology           1,380
Orthopedics          1,050
Dermatology          1,060
Neurology            1,090
```

Display the department legend below the chart.

Use Recharts.

The chart should have a clean healthcare dashboard appearance.

---

# 11. Revenue Chart

Create a card:

```text
Revenue
```

Legend:

```text
Income
Expense
```

Filter:

```text
Last Year
```

X-axis:

```text
Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec
```

Y-axis can represent revenue values such as:

```text
0
500
1000
1500
2000
```

Use mock data.

The chart should be a clean line chart with subtle grid lines.

---

# 12. Reports Panel

Create a card titled:

```text
Reports
```

Add a three-dot action button.

Mock reports:

```text
Medication stock running low in Pharmacy
5m ago

System lag on Outpatient Registration
Eliana Marks (Front Desk)
19h ago

Air conditioning error in ICU ward
Eduardo Huarez (Maintenance Team)
Yesterday

Broken wheelchair near Emergency entrance
Andrew Feigh (Hospital Staff)
Yesterday
```

Each row should have:

- Warning/status icon
- Report title
- Reporter/subtitle where applicable
- Time
- `Details` action

The panel should be visually compact.

---

# 13. Patient Appointment Table

Create a large card titled:

```text
Patient Appointment
```

Top-right filter:

```text
This Week
```

Columns:

```text
Checkbox
NAME
DOCTOR (+ SPECIALTY)
APPOINTMENT TYPE
DATE & TIME
STATUS
Actions
```

Use mock rows:

```text
Alicia Perth
PT-2035-001
Dr. Amelia Hart
Cardiology
Consultation
20 March 2035
09:00 - 09:20
Completed

Bima Kurnia
PT-2035-024
Dr. Rizky Pratama
General Medicine
Follow-up
20 March 2035
10:15 - 10:45
Scheduled

Clara Wright
PT-2035-053
Dr. Sophia Liang
Pediatrics
Consultation
20 March 2035
13:00 - 13:30
Completed

Erica Smith
PT-2035-091
Dr. Nina Alvarez
Dermatology
Surgery
06 March 2035
08:00 - 11:00
Scheduled

Rendy Tan
PT-2035-062
Dr. Daniel Obeng
Orthopedics
Follow-up
06 March 2035
15:30 - 16:00
Cancelled

Sintya Wavy
PT-2035-021
Dr. Rudy Writes
Cardiology
Surgery
07 March 2035
09:00 - 09:20
Completed
```

Status badges:

- Completed → green/teal
- Scheduled → light teal
- Cancelled → light red

Use a reusable status badge component.

Each row should have a three-dot action menu.

---

# 14. Right Sidebar

Create a reusable:

```text
DashboardRightSidebar
```

It should contain four sections.

---

## 14.1 Mini Calendar

Header:

```text
March 2035
```

Include previous/next month buttons.

Display:

```text
Sun Mon Tue Wed Thu Fri Sat
```

Highlight:

- Selected day `8` with teal filled circle
- Another relevant day such as `20` with a light teal background

The calendar is mock/static for now but should have basic month navigation if easy to implement.

---

# 15. Agenda

Title:

```text
Agenda
```

Three mock events:

### 17 Fri

```text
Meeting
Monthly Staff Meeting & Hospital Update
09:00 - 10:30
```

### 20 Mon

```text
Training
Industry Networking Night
14:05 - 16:00
```

### 28 Tue

```text
Review
Policy Review & Compliance Documentation
10:00 - 11:00
```

Use colored event labels but keep the overall color palette restrained.

---

# 16. Doctors' Schedule

Title:

```text
Doctors' Schedule
```

Summary cards:

```text
35
All Doctor

24
Available

11
Unavailable
```

Doctor list:

```text
Dr. Amelia Hart
Cardiology
08:00 - 12:00
Available

Dr. Rizky Pratama
General Medicine
14:00 - 20:00
Unavailable

Dr. Sophia Liang
Pediatrics
13:00 - 17:00
Available

Dr. Daniel Obeng
Orthopedics
09:00 - 15:00
Unavailable

Dr. Nina Alvarez
Dermatology
16:00 - 20:00
Available

Dr. Rudy Writes
Cardiology
08:00 - 12:00
Available
```

Each doctor should have:

- Circular avatar with initials
- Name
- Specialty
- Working hours
- Availability badge

---

# 17. Recent Activity

Title:

```text
Recent Activity
```

Mock activities:

```text
New patient profile created
PT-2035-112
3m ago

Appointment rescheduled
for #PT-2035-024 (Cardiology)
12m ago

Discharge summary updated
for #PT-2035-089
49m ago

New doctor added
Dr. Kevin Lin (Neurology)
2h ago

Billing invoice generated
for #PT-2035-067
3h ago

Billing invoice generated
for #PT-2035-065
4h ago

Billing invoice generated
for #PT-2035-068
5h ago
```

Use small icons and timestamps.

---

# 18. Mock Data Architecture

Because the backend is not ready, **do not hardcode data directly inside UI components**.

Create a mock-data layer such as:

```text
src/
├── data/
│   ├── dashboard.ts
│   ├── patients.ts
│   ├── doctors.ts
│   ├── appointments.ts
│   └── reports.ts
```

Example:

```ts
export const dashboardStats = [
  {
    title: "Overall Visitors",
    value: "24,580",
    change: "+12%",
    comparison: "vs. yesterday",
  },
];
```

Components should receive data through props.

Bad:

```tsx
<div>24,580</div>
```

Prefer:

```tsx
<StatCard {...stat} />
```

This will make future API integration easier.

---

# 19. Prepare for Future Backend Integration

Keep the frontend architecture API-ready.

Recommended:

```text
src/
├── app/
├── components/
├── data/
│   └── mock/
├── services/
│   ├── patient.service.ts
│   ├── doctor.service.ts
│   ├── appointment.service.ts
│   └── dashboard.service.ts
├── hooks/
├── types/
└── lib/
```

For now:

```text
Component
   ↓
Mock data
```

Later:

```text
Component
   ↓
React Query hook
   ↓
Service
   ↓
Axios
   ↓
Backend API
```

Do not implement fake API endpoints unless necessary.

---

# 20. TypeScript Requirements

Define interfaces/types for the major entities.

Example:

```ts
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar?: string;
  startTime: string;
  endTime: string;
  status: "available" | "unavailable";
}
```

Also create types for:

- DashboardStat
- Patient
- Appointment
- Report
- Department
- Activity
- AgendaEvent

Avoid `any`.

---

# 21. Component Requirements

Do not create one giant dashboard component.

Prefer reusable components such as:

```text
components/
├── layout/
│   ├── Sidebar.tsx
│   ├── DashboardHeader.tsx
│   └── RightSidebar.tsx
│
├── dashboard/
│   ├── StatCard.tsx
│   ├── PatientAgeChart.tsx
│   ├── DepartmentChart.tsx
│   ├── RevenueChart.tsx
│   ├── ReportsPanel.tsx
│   ├── AppointmentTable.tsx
│   ├── MiniCalendar.tsx
│   ├── Agenda.tsx
│   ├── DoctorSchedule.tsx
│   └── RecentActivity.tsx
│
└── ui/
    └── ...
```

Use shadcn/Base UI components wherever appropriate.

---

# 22. Responsive Design

Desktop should be the primary target because the reference is desktop-first.

Recommended behavior:

### Desktop

```text
Sidebar | Main Content | Right Sidebar
```

### Tablet

```text
Collapsible Sidebar
Main Content
Right Sidebar below or collapsible
```

### Mobile

```text
Top Header
Main Content
Cards stacked
Right sidebar sections stacked
```

The appointment table can use horizontal scrolling.

Do not allow the entire page to overflow horizontally.

---

# 23. Accessibility

Implement basic accessibility:

- Buttons must have accessible labels
- Icon-only buttons should have `aria-label`
- Inputs should have labels/placeholders
- Use semantic HTML
- Maintain sufficient text/background contrast
- Keyboard-accessible dropdowns/dialogs
- Do not rely only on color to communicate status

---

# 24. Interaction Requirements

The dashboard is primarily a UI prototype, but basic interactions should work.

Implement where appropriate:

- Sidebar active navigation
- Search input state
- Notification button
- Settings button
- Month navigation
- Dashboard period dropdown
- Table row selection
- Three-dot action menus
- Doctor availability display
- Responsive sidebar toggle

No real backend action is required.

If an action has no backend yet, keep it as a UI interaction or mock it with local state.

---

# 25. Routing

Use Next.js App Router.

At minimum:

```text
/
└── redirect or render dashboard

/dashboard
```

Create placeholder pages for navigation if needed:

```text
/dashboard
/appointments
/patients
/doctors
/departments
/calendar
/inventory
/messages
/payment
```

These pages do not need complete functionality yet.

For the current task, prioritize the `/dashboard` page.

---

# 26. Performance

- Avoid unnecessary client components.
- Keep static/mock data outside components.
- Use `"use client"` only for components requiring browser interaction, charts, state, or event handlers.
- Do not add unnecessary dependencies.
- Keep components reasonably small.
- Use responsive containers rather than fixed pixel widths where possible.

Charts can be client components because Recharts requires browser rendering.

---

# 27. Design Details

Match the reference screenshot carefully:

### Background

Use a very light cool gray/blue-gray for the dashboard background.

### Cards

Use:

- White
- Thin light border
- Subtle shadow
- Rounded corners

### Primary accent

Use a teal/turquoise tone consistently.

### Typography

Use a modern sans-serif font.

Hierarchy:

```text
Page title       → medium/bold
Card title       → medium
Large metric     → bold
Supporting text  → small/light
Table text       → compact
```

### Spacing

Use consistent Tailwind spacing.

Avoid overly tight components.

---

# 28. Do Not Over-Engineer

This is currently a frontend prototype.

Do NOT implement:

- Database
- Authentication backend
- Real payment processing
- Real-time WebSocket
- Real notification service
- File upload backend
- Complex state management unless necessary
- Backend API calls
- Server-side database queries

Mock everything needed for the dashboard.

---

# 29. Final Acceptance Criteria

The implementation is considered successful when:

1. `/dashboard` visually resembles the provided reference.
2. Sidebar matches the healthcare dashboard style.
3. Header contains title, search, notifications, settings, and user profile.
4. Three statistics cards are present.
5. Patient age bar chart is present.
6. Department donut chart is present.
7. Revenue line chart is present.
8. Reports panel is present.
9. Patient appointment table is present.
10. Right sidebar contains:
    - Calendar
    - Agenda
    - Doctors' Schedule
    - Recent Activity
11. All displayed data comes from mock-data files.
12. Components are reusable and separated by responsibility.
13. TypeScript has no unnecessary `any`.
14. Layout is responsive.
15. No backend is required.
16. The project remains easy to connect to a future backend API.
17. Existing Next.js/shadcn/Base UI configuration is preserved.

---

# 30. Implementation Priority

Implement in this order:

### Phase 1 — Layout

1. Dashboard page
2. Sidebar
3. Header
4. Main content grid
5. Right sidebar

### Phase 2 — Main content

6. Statistics cards
7. Patient age chart
8. Department chart
9. Revenue chart
10. Reports

### Phase 3 — Data

11. Appointment table
12. Calendar
13. Agenda
14. Doctor schedule
15. Recent activity

### Phase 4 — Polish

16. Responsive behavior
17. Hover states
18. Dropdowns
19. Table interactions
20. Spacing/typography refinement
21. Accessibility
22. Remove TypeScript/build errors

---

# 31. Important Agent Instructions

- Use the screenshot as the visual source of truth.
- Do not replace the design with a generic dashboard template.
- Reuse shadcn/Base UI components where appropriate.
- Use Lucide icons.
- Use Recharts for charts.
- Use mock data because the backend is not ready.
- Keep mock data separate from UI components.
- Make the architecture API-ready.
- Prefer reusable components over duplicated JSX.
- Do not create unnecessary dependencies.
- Do not implement backend functionality.
- Do not stop after creating only the basic layout; complete the dashboard UI.
- After implementation, check the page for visual consistency, responsive issues, TypeScript errors, and broken imports.
