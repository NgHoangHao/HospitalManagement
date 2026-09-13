Medlink — Patients Management & Patient Details UI Coding Prompt

1. Objective

Implement the Medlink Patients module as two frontend pages:

Patients list: /patient-management

Patient details: /patient-management/[id]

The supplied Patient Management and Patient Details screenshots are the primary visual source of truth. Match them as closely as practical, especially:

Overall page composition

Sidebar/header proportions

Content width and spacing

Card sizes and alignment

Typography hierarchy

Colors

Border radius

Table density

Badge styles

Chart proportions

Responsive behavior

The backend is not ready.

Use realistic mock data and keep the data layer independent from the UI so the mock implementation can later be replaced by API calls without rewriting the components.

Do not implement backend functionality.

2. Important Existing-Project Rules

Before writing code:

Inspect the existing project structure.

Identify the existing Medlink layout components.

Identify the existing Sidebar.

Identify the existing Dashboard/Header component.

Identify the existing Footer.

Identify existing Card, Button, Input, Select, Checkbox, Badge, Tabs, and Table components.

Identify the existing Tailwind/design tokens and primary color.

Identify any existing patient/authentication/navigation utilities.

Reuse existing implementations whenever possible.

Only create new components when an equivalent component does not already exist.

Do not rewrite unrelated files.

Do not replace the project's configuration.

Do not introduce a second design system.

If the existing project uses slightly different folder names, preserve its conventions rather than forcing the exact structure below.

3. Technology

Use the existing project stack:

Next.js

Next.js App Router

TypeScript

Tailwind CSS

Base UI / shadcn-style components

Nova preset

lucide-react

Recharts

Do not introduce:

Material UI

Ant Design

Chakra UI

Bootstrap

Another large component library

Use lucide-react for icons where appropriate:

Users

Calendar

Clock

Heart

Activity

FileText

Pill

Download

Search

Filter

ChevronDown

Plus

ShieldCheck

Droplet

Scale

Thermometer

MoreHorizontal

ArrowLeft

Mail

Phone

MapPin

UserRound

AlertCircle

Use only icons that are actually useful to the UI. Do not add decorative icons everywhere.

4. Routes — IMPORTANT

Use these routes consistently throughout the implementation:

/patients
/patients/[id]

The original requirement mentioned /patient-management, but the detailed specification and component architecture use /patients.

Use /patients as the canonical route.

Patient names/rows should navigate to:

/patients/{patientId}

Example:

/patients/PT-2035-078

Do not create duplicate route systems unless the existing application already requires a compatibility redirect.

5. Visual Design System

The Patients module should follow the existing Medlink visual language.

Page

Very light blue-gray background

White cards

White sidebar

White header

Dark navy primary text

Muted blue-gray secondary text

Teal/turquoise primary accent

Thin subtle borders

Soft shadows

Rounded cards

Approximate colors:

Primary:
#00BBA7

Dark navy:
#1E293B

Muted text:
#94A3B8

Page background:
#F8FAFC

Border:
#E2E8F0

These values are only fallback references.

If the project already has design tokens, use the project's tokens instead of hard-coding duplicate colors.

Containers

Prefer:

rounded-xl
rounded-2xl
border
shadow-sm

Do not use:

Heavy shadows

Glassmorphism

Excessive gradients

Neon colors

Huge typography

Excessive animation

6. Shared Layout

Both pages should use the same Medlink application shell:

┌───────────────────┬──────────────────────────────────────────────┐
│                   │ Header                                      │
│                   ├──────────────────────────────────────────────┤
│     Sidebar       │ Main Content                                 │
│                   │                                              │
│                   │                                              │
│                   │ Footer                                       │
└───────────────────┴──────────────────────────────────────────────┘

Reuse the existing:

Sidebar

Dashboard Header

Footer

Do not duplicate these components inside patient-specific components.

7. Sidebar

The Patients navigation item must be active.

Active state:

Teal/turquoise background

White icon

White text

Rounded shape

Visually prominent

Inactive navigation items should use the existing Medlink sidebar styling.

Keep the sidebar consistent with other Medlink pages.

Do not create a new sidebar specifically for Patients.

8. Header

Patients List

Title:

Patients

Use the existing Medlink header style.

Patient Details

Title:

Patient Details

Breadcrumb:

Patients / Patient Details

Use the project's existing header/breadcrumb implementation if available.

Do not hard-code a second header design.

9. Patients List Page

Route:

/patients

The list page is a patient-management table.

Primary structure:

Header
↓
Filter toolbar
↓
Patients table
↓
Pagination/footer area if already supported by the existing design

Do not add dashboard metric cards unless they are clearly present in the supplied reference screenshot.

The original specification mentioned "quick stats", but no exact quick-stat content was defined. Do not invent metric cards without visual evidence.

10. Patients List — Filter Toolbar

Place the filter controls above the table.

Filters:

Gender

Gender ▼

Expected values:

All
Male
Female

Age

Age ▼

Use reasonable ranges:

All
0–17
18–30
31–45
46–60
61+

Patient Type

Patient Type ▼

Options:

All
Inpatient
Outpatient

Condition

Condition ▼

Options should be generated from the available mock patient data rather than hard-coded independently.

Example:

All
Hypertension
Gastritis
Dengue Fever
Bone Fracture
Acne
Arrhythmia

If the existing project has a reusable Select/Dropdown component, use it.

11. Patient Search

If the reference screenshot contains a patient search field, implement it.

Search should filter by:

Patient name

Patient ID

Doctor name

Condition

Search should update the visible rows immediately.

If the reference screenshot does not contain a dedicated patient search field, do not add a large new search section just because it is technically useful.

The global Medlink header search should remain controlled by the shared header.

12. Patients Table

Use a responsive table.

Columns:

Select
Name / ID
Gender / Age
Condition
Doctor / Department
Patient Type
Admission Date
Location
Status

Keep the table visually compact and aligned.

Use the existing Table component if available.

13. Patient Selection

The first column contains a checkbox.

Requirements:

Individual row selection

Select-all checkbox in the header if consistent with the reference

Accessible checkbox labels

Selection does not need bulk actions because no bulk-action behavior is specified.

Do not invent:

Delete selected patients

Export selected patients

Bulk status updates

unless the existing application already provides these features.

14. Patient Name Cell

Display:

[Avatar]  Patient Name
          #PT-2035-001

Requirements:

Circular patient avatar

Patient name in bold/dark text

Patient ID below in smaller muted text

Patient name is clickable

Clicking navigates to /patients/[id]

Example:

Daniel Wong
#PT-2035-078

15. Avatar Handling

Mock avatars may use:

/avatars/alicia.jpg
/avatars/bima.jpg
/avatars/clara.jpg
/avatars/daniel.jpg
/avatars/erica.jpg
/avatars/francis.jpg

If these files do not exist:

Do not break the page

Use a neutral fallback avatar

Prefer an existing avatar component/fallback

Do not rely on an external image service unless the project already uses one

If using Next.js Image, configure it according to the existing project conventions.

16. Gender / Age

Display a compact representation:

♀ 34

or:

♂ 42

Use the existing typography and spacing.

Do not use color alone to communicate gender.

17. Condition

Display the primary diagnosis:

Examples:

Hypertension
Gastritis
Dengue Fever
Bone Fracture
Acne
Arrhythmia

Keep it visually prominent enough to scan but not larger than the patient name.

18. Doctor / Department

Two-line layout:

Dr. Amelia Hart
Cardiology

Doctor:

Darker text

Slightly stronger weight

Department:

Smaller

Muted

19. Patient Type

Display:

Outpatient

or:

Inpatient

Use a simple text/badge treatment consistent with the reference.

Do not over-style this column.

20. Admission Date

For inpatient patients:

11 March 2035

For outpatients:

—

Do not display fake admission dates for outpatients.

21. Location

For inpatient patients:

Room 402B - 4th Floor

For outpatients:

—

Keep long locations from breaking the table layout.

22. Patient Status Badge

Supported statuses:

"Discharged"
"In Treatment"
"Admitted"

Visual treatment:

Discharged

Soft gray/slate background with muted text.

In Treatment

Soft teal/blue background with teal text.

Admitted

Soft green/mint background with green text.

Create a reusable:

PatientStatusBadge

component.

Do not duplicate badge styling inside the table.

23. Patient Details Page

Route:

/patients/[id]

For the reference patient:

PT-2035-078
Daniel Wong

The page should be composed of reusable sections rather than one giant component.

Recommended visual hierarchy:

Patient profile + member card
↓
Vitals
↓
Blood pressure chart + Medical information
↓
Health reports + Patient note + Appointments

On smaller screens these sections should stack naturally.

24. Patient Profile Header

Left/main card contains:

Avatar

Large patient photo/avatar.

Name

Daniel Wong

Patient ID

#PT-2035-078

Use a small teal ID badge.

Contact information

Display:

+62 812-9012-4477
daniel.wong@hospital.com
Jl. Kaliurang No. 88, Yogyakarta, Indonesia
+62 812-9988-4411 (Michelle Wong/Spouse)

Use small Lucide icons where appropriate:

Phone

Mail

MapPin

UserRound / Heart

Do not make the icons visually dominant.

25. Patient Metadata

Display:

Age & Gender
42 / Male

Date of Birth
23 July 1993

Blood Type
O+

Occupation
Project Manager

Status
Post-Op (Inpatient)

Insurance
BPJS - Class 1

Use a responsive grid.

On desktop:

2–3 columns

On mobile:

1 column

Keep labels muted and values stronger.

26. Digital Insurance / Member Card

Place the member card on the right side of the profile area on desktop.

Reference content:

Medlink
Gold

Daniel Wong

#PT-2035-078
EXPIRY DATE
09/35

Visual direction:

Teal/turquoise card

Rounded corners

Bright healthcare/SaaS aesthetic

Subtle gradient only if it matches the supplied screenshot

Gold badge

Small Medlink branding

Decorative payment-card style circles if present in the reference

Do not make this look like a real financial payment card.

It is a digital hospital membership/insurance card.

On mobile, place it below the patient profile information.

27. Vitals Cards

Display exactly three vitals cards:

Blood Sugar

171 mg/dL

Icon:

Droplet

Body Weight

62 kg

Icon:

Scale

Temperature

37 °C

Icon:

Thermometer

Use equal-height cards on desktop.

Use a responsive grid:

Desktop: 3 columns
Tablet: 3 or 2 columns depending on available width
Mobile: 1 column

Do not introduce additional vital metrics not specified.

28. Blood Pressure Chart

Title:

Blood Pressure

Subtitle:

Last check-up: Feb, 23 2035

Use Recharts.

Months:

Jan
Feb
Mar
Apr
May
Jun
Jul
Aug
Sep
Oct
Nov
Dec

Important data-model correction

The original specification requested a legend for:

Heart Rate
Blood Pressure

but the original mock data only contained one value:

{ month: "Jan", bp: 75 }

Do not create a fake Heart Rate series without data.

Choose one of these approaches:

Preferred: Add an explicit heartRate field to the mock data and render both series if the screenshot clearly shows both.

If the screenshot only visually requires a blood-pressure series, render only Blood Pressure and remove the unused legend.

The implementation must never display a legend for data that does not exist.

Use:

ResponsiveContainer

Recharts

Soft grid lines

Muted axis labels

Tooltip

Accessible chart container if supported by the project

Avoid excessive chart decoration.

29. Medical Information

Create a medical information section.

Conditions

Display:

Bone Fracture
Left Tibia (Post-Surgery)

Hypertension
Controlled

Use a compact diagnosis layout.

Allergies

Display pill/tag items:

Penicillin
Dust Mites
Aspirin
Peanuts
Shellfish

Use small colored indicators/bullets.

Do not use alarming red styling for every allergy unless the reference specifically does.

30. Prescriptions / Medications

Create a responsive medications table.

Columns:

Select
Name
Dosage
Frequency
Start - End Date
Status

Rows:

Paracetamol Tablet
500 mg
Every 6 hours as needed
11 Mar 2035 - 15 Mar 2035
Completed

Enoxaparin Injection
40 mg
Once daily
11 Mar 2035 - 18 Mar 2035
Active

Amlodipine Tablet
5 mg
Once daily (morning)
01 Jan 2035 - Ongoing
Discontinued

Statuses:

Completed

Soft green badge.

Active

Soft teal badge.

Discontinued

Soft red/gray badge.

Create reusable medication status styling rather than duplicating classes.

31. Health Reports

Section title:

Health Reports

Include an options menu icon if it exists in the reference.

Each report row contains:

[PDF icon]  File name
            File size                         Download

Mock reports:

Orthopedic Surgery Report.pdf — 2.5 MB
Inpatient Insurance Claim.pdf — 2.5 MB
Informed Consent Surgery.pdf — 4.4 MB
Orthopedic Surgery Report.pdf — 1.2 MB
Inpatient Insurance Claim.pdf — 1.5 MB

The download button should be a mock UI action only unless actual local files already exist.

Do not invent backend document storage.

32. Patient Note

Title:

Patient Note

Metadata:

Dr. Sam Jaguar
11 March 2035

Content:

Daniel is stable post-op with well-controlled pain, and early mobilization is planned. Continue regular blood pressure monitoring and adjust medication if pain or hypertension worsens.

Style:

Comfortable reading width

Muted metadata

Clear text hierarchy

No excessive card decoration

33. Appointments History

Title:

Appointments

Tabs:

All
Upcoming
History

Filtering behavior:

All

Show all appointments.

Upcoming

Show future/scheduled appointments.

History

Show completed/past appointments.

Use the existing Tabs component if available.

34. Appointment Table

Columns:

Select
Date
Time
Type
Doctor
Status
Note

Mock data:

10 Mar 2035
16:00 - 16:30
Consultation
Dr. Daniel Obeng
Orthopedics
Completed
Pre-op assessment

11 Mar 2035
08:00 - 11:00
Surgery
Dr. Daniel Obeng
Orthopedics
Completed
Tibia fracture fixation

18 Mar 2035
09:30 - 10:00
Follow-up
Dr. Daniel Obeng
Orthopedics
Scheduled
Wound check & X-ray review

Use clear status badges.

35. Mock Data

Create:

src/data/mock/patients.ts

Use typed constants.

Patients list:

export const mockPatientsList: PatientListItem[] = [
  {
    id: "PT-2035-001",
    name: "Alicia Perth",
    avatar: "/avatars/alicia.jpg",
    gender: "Female",
    genderSymbol: "♀",
    age: 34,
    condition: "Hypertension",
    doctorName: "Dr. Amelia Hart",
    department: "Cardiology",
    patientType: "Outpatient",
    admissionDate: null,
    location: null,
    status: "Discharged",
  },
  {
    id: "PT-2035-024",
    name: "Bima Kurnia",
    avatar: "/avatars/bima.jpg",
    gender: "Male",
    genderSymbol: "♂",
    age: 29,
    condition: "Gastritis",
    doctorName: "Dr. Rizky Pratama",
    department: "General Medicine",
    patientType: "Outpatient",
    admissionDate: null,
    location: null,
    status: "Discharged",
  },
  {
    id: "PT-2035-053",
    name: "Clara Wright",
    avatar: "/avatars/clara.jpg",
    gender: "Female",
    genderSymbol: "♀",
    age: 7,
    condition: "Dengue Fever",
    doctorName: "Dr. Sophia Liang",
    department: "Pediatrics",
    patientType: "Outpatient",
    admissionDate: null,
    location: null,
    status: "In Treatment",
  },
  {
    id: "PT-2035-078",
    name: "Daniel Wong",
    avatar: "/avatars/daniel.jpg",
    gender: "Male",
    genderSymbol: "♂",
    age: 42,
    condition: "Bone Fracture",
    doctorName: "Dr. Daniel Obeng",
    department: "Orthopedics",
    patientType: "Inpatient",
    admissionDate: "11 March 2035",
    location: "Room 402B - 4th Floor",
    status: "Admitted",
  },
  {
    id: "PT-2035-091",
    name: "Erica Smith",
    avatar: "/avatars/erica.jpg",
    gender: "Female",
    genderSymbol: "♀",
    age: 26,
    condition: "Acne",
    doctorName: "Dr. Nina Alvarez",
    department: "Dermatology",
    patientType: "Outpatient",
    admissionDate: null,
    location: null,
    status: "In Treatment",
  },
  {
    id: "PT-2035-129",
    name: "Francis Rowe",
    avatar: "/avatars/francis.jpg",
    gender: "Male",
    genderSymbol: "♂",
    age: 51,
    condition: "Arrhythmia",
    doctorName: "Dr. Amelia Hart",
    department: "Cardiology",
    patientType: "Inpatient",
    admissionDate: "10 March 2035",
    location: "Room 305A - 3rd Floor",
    status: "Admitted",
  },
];

Create a typed detail object for:

PT-2035-078

with:

Daniel Wong

Use the detailed patient information specified in this prompt.

36. TypeScript Types

Create:

src/types/patient.ts

Use explicit types.

export type PatientStatus =
  | "Discharged"
  | "In Treatment"
  | "Admitted";

export type PatientType =
  | "Inpatient"
  | "Outpatient";

export type Gender =
  | "Male"
  | "Female";

export type MedicationStatus =
  | "Completed"
  | "Active"
  | "Discontinued";

export type AppointmentStatus =
  | "Completed"
  | "Scheduled"
  | "Cancelled";

Patient list:

export interface PatientListItem {
  id: string;
  name: string;
  avatar: string;
  gender: Gender;
  genderSymbol: string;
  age: number;
  condition: string;
  doctorName: string;
  department: string;
  patientType: PatientType;
  admissionDate: string | null;
  location: string | null;
  status: PatientStatus;
}

Medication:

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  status: MedicationStatus;
}

Health report:

export interface HealthReport {
  id: string;
  title: string;
  size: string;
}

Appointment:

export interface PatientAppointment {
  id: string;
  date: string;
  time: string;
  type: string;
  doctor: string;
  department: string;
  status: AppointmentStatus;
  note: string;
}

Blood pressure point:

export interface BloodPressurePoint {
  month: string;
  bp: number;
  heartRate?: number;
}

Detail:

export interface PatientDetail {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  age: number;
  gender: Gender;
  dob: string;
  bloodType: string;
  occupation: string;
  status: string;
  insurance: string;

  memberCard: {
    tier: string;
    cardNumber: string;
    expiryDate: string;
  };

  vitals: {
    bloodSugar: string;
    bodyWeight: string;
    temperature: string;
  };

  bloodPressureData: BloodPressurePoint[];

  conditions: Array<{
    name: string;
    note: string;
  }>;

  allergies: string[];

  medications: Medication[];

  healthReports: HealthReport[];

  doctorNote: {
    doctorName: string;
    date: string;
    content: string;
  };

  appointments: PatientAppointment[];
}

Never use any.

Do not use:

as any

or:

@ts-ignore

or:

@ts-expect-error

37. Recommended Component Architecture

Use this structure where appropriate:

src/
├── app/
│   └── patients/
│       ├── page.tsx
│       └── [id]/
│           └── page.tsx
│
├── components/
│   └── patients/
│       ├── PatientsTableToolbar.tsx
│       ├── PatientsTable.tsx
│       ├── PatientStatusBadge.tsx
│       ├── PatientProfileHeader.tsx
│       ├── PatientDigitalCard.tsx
│       ├── PatientVitalsCards.tsx
│       ├── BloodPressureChart.tsx
│       ├── MedicalInfoSection.tsx
│       ├── PrescriptionTable.tsx
│       ├── HealthReportsList.tsx
│       ├── PatientNoteCard.tsx
│       └── PatientAppointmentsTable.tsx
│
├── data/
│   └── mock/
│       └── patients.ts
│
├── hooks/
│   └── usePatients.ts
│
├── services/
│   └── patient.service.ts
│
└── types/
    └── patient.ts

If shared components already exist, use them.

Do not create duplicate:

Sidebar

Header

Footer

Button

Input

Select

Badge

Table

Tabs

38. Hook Responsibilities

Create/use:

usePatients.ts

The hook should contain client-side UI state such as:

Search query

Gender filter

Age filter

Patient type filter

Condition filter

Selected patient IDs

Appointment tab where appropriate

Filtering should be derived from the mock dataset.

Do not mutate the original mock array.

Example conceptual flow:

mockPatientsList
       ↓
usePatients()
       ↓
search + filters
       ↓
filteredPatients
       ↓
PatientsTable

39. Service Layer

Create:

src/services/patient.service.ts

The service can expose placeholder functions such as:

getPatients()
getPatientById(id)

For now they may return mock data.

The service must not call an invented API endpoint.

Keep a clear boundary:

Component
   ↓
Hook
   ↓
Service
   ↓
Mock data

Later:

Component
   ↓
Hook
   ↓
Service
   ↓
Backend API

The UI components should not directly know where patient data comes from.

40. Client / Server Component Rules

The patient list itself can be rendered from a Server Component if possible.

Interactive features should live in Client Components:

Filter controls

Search

Checkboxes

Tabs

Tooltips

Chart interactions

Download mock actions

Do not make the entire application client-side unnecessarily.

Avoid hydration problems.

Do not access:

window
document
localStorage

inside Server Components.

41. Responsive Design

Desktop — 1280px+

Follow the supplied screenshots closely.

List page:

Full-width patient table

Sidebar visible

Header visible

Filter toolbar aligned cleanly

Table has comfortable column spacing

Details page:

Profile + member card side by side

Three vitals in one row

Chart and medical information arranged side by side where space permits

Lower sections use the screenshot's multi-column arrangement

Tablet — 768px–1279px

Preserve sidebar if the existing application uses a collapsible sidebar

Tables may scroll horizontally

Do not compress columns until text becomes unreadable

Stack detail sections when necessary

Member card should resize without overflowing

Vitals may become 2 + 1 or another natural responsive arrangement

Mobile — <768px

List page:

Single-column content

Filter controls stack or become horizontally scrollable

Table uses overflow-x-auto

Do not force all columns into a tiny viewport

Keep patient name/avatar visible and readable

Details page:

Single-column sections

Profile card stacks

Member card stacks below profile

Vitals stack

Chart becomes full width

Medical information stacks

Tables scroll horizontally where necessary

Never allow horizontal scrolling on the entire page.

Only table containers should horizontally scroll when needed.

42. Footer

Reuse the existing Medlink Footer.

If no shared Footer exists, use:

Copyright © 2025 Medlink
Privacy Policy
Terms and Conditions
Contact

Use small muted text.

If the reference screenshot contains social icons, reuse the project's icon conventions.

Do not create unrelated footer content.

43. Loading / Empty / Error States

Even with mock data, components should be structured so states can be added later.

At minimum, handle:

Empty patient result

Show:

No patients found

when filters/search return no records.

Invalid patient ID

If /patients/[id] does not match a mock patient:

Show a clean not-found state:

Patient not found

with a link/button back to:

/patients

Do not render undefined patient fields.

44. Accessibility

Requirements:

Semantic HTML

Proper table headers

Accessible form controls

Labels associated with controls

Keyboard navigation

Visible focus states

Accessible buttons

Accessible tabs

Accessible tooltips where needed

Do not rely only on color to communicate status

Images must have appropriate alt text

Icon-only buttons must have aria-label

For example:

<button
  type="button"
  aria-label="Download health report"
>
  <Download />
</button>

45. Performance & Code Quality

Use next/image where appropriate.

Avoid unnecessary client components.

Avoid unnecessary re-renders.

Use stable keys.

Do not duplicate large data arrays in components.

Keep components focused.

Keep business/data logic outside presentational components.

Avoid deeply nested conditional JSX when a small helper/component is clearer.

Do not create abstractions that are unnecessary for this page.

Do not install dependencies without checking whether the project already provides the required functionality.

46. Interaction Requirements

The following interactions must work:

Patient filters

Changing:

Gender
Age
Patient Type
Condition

updates the table.

Search

If a patient search field is present in the reference:

Search updates results immediately.

Search is case-insensitive.

Search matches name, ID, doctor, or condition.

Patient navigation

Clicking a patient name:

/patients/PT-2035-078

opens the patient detail page.

Appointment tabs

All
Upcoming
History

filter appointment rows.

Password-like controls

None are required on this module.

Health report download

Use a mock action only unless actual files already exist.

Selection

Checkboxes should work visually and maintain selected state.

No bulk actions are required.

47. Data Consistency Rules

Keep these relationships consistent:

PT-2035-078
        ↓
Daniel Wong
        ↓
Bone Fracture
        ↓
Dr. Daniel Obeng
        ↓
Orthopedics
        ↓
Inpatient
        ↓
Room 402B - 4th Floor
        ↓
Admitted

The detail page must be generated from the patient ID rather than always rendering Daniel Wong regardless of the URL.

For example:

/patients/PT-2035-078

should resolve to the corresponding detail object.

If only one detail object exists in mock data, unsupported IDs should show the not-found state.

48. Important Corrections From the Original Prompt

The implementation must fix these inconsistencies:

Route inconsistency

Use:

/patients
/patients/[id]

not /patient-management.

Blood pressure / heart rate inconsistency

Do not display a Heart Rate legend unless heartRate data exists.

Quick stats

Do not invent patient-management metric cards because no exact values were specified.

Pagination

Do not invent complex pagination if the screenshot does not show it.

If the screenshot clearly contains pagination, reproduce it visually and make it work against the mock list.

Bulk actions

Checkboxes are required, but no bulk-action workflow was specified.

Do not invent one.

Medical content

Keep the supplied mock patient data as demonstration data. Do not claim it represents real patient records.

49. Suggested Page Composition

/patients

Conceptually:

<DashboardLayout>
  <DashboardHeader title="Patients" />

  <main>
    <PatientsTableToolbar />

    <PatientsTable
      patients={filteredPatients}
      selectedIds={selectedIds}
      onSelectionChange={...}
    />
  </main>

  <Footer />
</DashboardLayout>

/patients/[id]

Conceptually:

<DashboardLayout>
  <DashboardHeader
    title="Patient Details"
    breadcrumb={["Patients", "Patient Details"]}
  />

  <main>
    <PatientProfileHeader />
    <PatientVitalsCards />

    <div>
      <BloodPressureChart />
      <MedicalInfoSection />
    </div>

    <div>
      <HealthReportsList />
      <PatientNoteCard />
      <PatientAppointmentsTable />
    </div>
  </main>

  <Footer />
</DashboardLayout>

Adjust the exact grid based on the screenshot.

50. Final Acceptance Criteria

The implementation is complete when:

Patients List

/patients renders successfully.

Existing Medlink Sidebar is present.

Patients is the active sidebar item.

Existing Medlink Header is reused.

Filter controls are present.

Gender filter works.

Age filter works.

Patient Type filter works.

Condition filter works.

Patient table renders correctly.

Patient avatar/name/ID are displayed.

Gender/age are displayed.

Condition is displayed.

Doctor/department are displayed.

Patient type is displayed.

Admission date is displayed.

Location is displayed.

Status badge is displayed.

Clicking a patient navigates to /patients/[id].

Empty search/filter results have a clear empty state.

Table is responsive.

Patient Details

/patients/PT-2035-078 renders successfully.

Patient profile is displayed.

Patient ID badge is displayed.

Contact information is displayed.

Metadata is displayed.

Digital member card is displayed.

Three vitals cards are displayed.

Blood pressure chart is rendered with Recharts.

Chart data matches the available mock data.

Medical conditions are displayed.

Allergies are displayed.

Medication table is displayed.

Medication status badges are displayed.

Health reports are displayed.

Download actions are present as mock actions.

Patient note is displayed.

Appointment table is displayed.

All / Upcoming / History tabs work.

Unsupported patient IDs show a not-found state.

Detail layout is responsive.

Code Quality

No any.

No @ts-ignore.

No @ts-expect-error.

No unnecessary dependencies.

No invented backend endpoints.

No duplicated global layout components.

No unrelated project rewrites.

Mock data is separated from UI.

Types are explicit.

Interactive state is isolated in appropriate Client Components.

Existing Medlink design tokens/components are reused.

51. Final Coding Workflow

Before finishing, follow this exact workflow:

Step 1 — Inspect

Inspect the existing project before changing anything.

Find:

Sidebar
Header
Footer
Card
Button
Input
Select
Checkbox
Badge
Tabs
Table
design tokens
auth/user context

Step 2 — Reuse

Reuse existing components wherever possible.

Step 3 — Build data layer

Create/update:

types/patient.ts
data/mock/patients.ts
services/patient.service.ts

Step 4 — Build list

Implement:

/patients

with working filters and patient navigation.

Step 5 — Build detail

Implement:

/patients/[id]

using the ID from the route.

Step 6 — Responsive pass

Test:

Desktop
Tablet
Mobile

Step 7 — Visual pass

Compare the implementation against the supplied screenshots.

Adjust:

Width

Height

Spacing

Typography

Card radius

Table density

Badge sizing

Chart dimensions

Alignment

Step 8 — TypeScript check

Run the project's existing type-check/lint/build commands.

Fix all errors introduced by the implementation.

Step 9 — Final safety check

Confirm:

No any

No broken imports

No missing avatar crashes

No undefined patient detail rendering

No invented API calls

No unrelated files modified

The goal is not to redesign the Patients module. The goal is to faithfully implement the supplied Medlink UI while keeping the code modular, typed, responsive, and easy to connect to a real backend later.