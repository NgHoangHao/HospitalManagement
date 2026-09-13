Medlink Doctors Management — Agent-Ready UI Implementation Spec

0. Implementation Contract

Build a production-quality Doctors module for the Medlink Hospital Management System.

Required routes

Use these routes consistently everywhere:

GET /doctor-management

GET /doctor-management/[id]

Do not use /doctors in links, route definitions, breadcrumbs, or acceptance criteria. The earlier draft contained both route styles; /doctor-management is the canonical route.

Scope

This task is frontend UI only.

Use mock data.

Do not create APIs, database models, server actions, mutations, authentication, or backend integrations.

Keep the data/service boundary clean so a REST/GraphQL backend can replace the mock implementation later.

Reuse the existing project shell and design system before creating new primitives.

Do not replace existing project configuration unless required for the requested UI.

Primary source of truth

The supplied Doctors Directory and Doctor Details screenshots are the visual source of truth for layout, hierarchy, spacing, card proportions, typography, colors, badges, charts, schedule widgets, and micro-interactions.

When the screenshot and this document conflict on visual details, prefer the screenshot. When this document conflicts with itself on implementation details, prefer the rules in this file.

1. Pre-Implementation Repository Inspection

Before writing code, inspect the existing repository.

Locate and reuse:

app/layout

the existing sidebar/navigation

the existing dashboard header

the existing footer

existing Button, Badge, Input, Select, Dialog/Modal, Table, Avatar, Tooltip, Tabs, Card, and Dropdown/Menu primitives

Tailwind theme/configuration

the existing icon strategy

the existing Recharts installation/version

existing font and typography tokens

existing route conventions

existing test/build/lint scripts

Do not create duplicates

If an equivalent shared component already exists, reuse it.

Only create a new shared component when:

the existing component cannot satisfy the UI,

extending it would create a breaking change, or

the project has no equivalent.

Do not rewrite unrelated pages.

2. Existing Stack

Keep the current project stack.

Expected stack:

Next.js App Router

TypeScript

Tailwind CSS

Base UI / shadcn-style components

Nova preset, when already configured

lucide-react

Recharts

Do not add:

Material UI

Ant Design

Chakra UI

Bootstrap

another design system

another icon library

Use existing package versions. Do not upgrade dependencies merely to complete this task.

3. Visual System

The module should feel like a polished hospital admin product rather than a demo.

Colors

Use project design tokens when they exist.

Fallback visual tokens:

Primary teal: #00BBA7

Page background: slate-50 / very light blue-gray

Primary text: dark navy / slate-900

Secondary text: slate-500 / slate-600

Borders: slate-200/60

Available: soft teal/green surface + readable green/teal text

Unavailable: soft red/pink surface + readable red text

Do not hard-code colors when the project already exposes equivalent theme tokens.

Surfaces

Cards:

rounded-xl or rounded-2xl

1px subtle border

soft shadow only

white surface

consistent internal padding

Avoid:

heavy drop shadows

glassmorphism

excessive gradients

giant headings

decorative animations

visually noisy patterns

Spacing

Use a consistent spacing rhythm.

Prefer:

page gutters that align with the existing shell

16–24px card padding

20–24px section gaps

6-column rhythm only where needed

consistent control heights

Avoid arbitrary one-off spacing values unless required for screenshot matching.

4. Page Shell

Both pages use the existing Medlink shell:

┌───────────────┬──────────────────────────────────────────────────────────────┐
│               │ Header                                                        │
│    Sidebar    ├──────────────────────────────────────────────────────────────┤
│               │ Main content                                                   │
│               │                                                                │
│               │                                                                │
│               ├──────────────────────────────────────────────────────────────┤
│               │ Footer                                                        │
└───────────────┴──────────────────────────────────────────────────────────────┘

Desktop

persistent sidebar

header aligned with main content

page content inside the existing application max-width/grid system

no unexpected horizontal overflow

Tablet

use the existing sidebar collapse/navigation behavior

content must remain readable without forcing desktop-only widths

Mobile

use the project's mobile navigation pattern

no fixed desktop sidebar width

no clipped cards or controls

tables may scroll horizontally inside their own container

5. Header

Reuse the existing DashboardHeader when available.

Directory breadcrumb

Doctors

Details breadcrumb

Doctors / Doctor Details

The Doctors crumb must be interactive and navigate back to:

/doctor-management

Header elements:

global search with placeholder Search anything

notification bell

notification indicator dot

settings action

user avatar/profile

user name: James Curtis

role: Admin

All icon-only controls need accessible labels and tooltips where the project supports them.

6. Sidebar

Reuse the existing sidebar.

Doctors must be the active navigation item:

teal/turquoise active background

white icon

white label

clear keyboard/focus state

Keep existing:

Medlink branding

primary navigation

Upgrade to Pro widget

Sign Out

Do not redesign the global sidebar unless the existing implementation is missing a required state.

7. Doctors Directory — /doctor-management

7.1 Page Header

Primary heading:

Doctors

Optional secondary helper text may be used only when consistent with the existing product shell.

Top toolbar layout:

[ 7 Available ] [ 5 Unavailable ]               [Filter] [Status ▾] [+ Add New Doctor]

Status summary pills

Available:

green/teal dot

text: 7 Available

Unavailable:

red/pink dot

text: 5 Unavailable

Do not hard-code these counts in the UI. Derive them from the current doctor collection.

The mock dataset must contain exactly:

7 Available

5 Unavailable

The original draft only provided 8 doctors; extend the mock dataset to 12 while preserving the supplied records.

7.2 Toolbar controls

Filter

Icon: Filter

Must provide a real interactive affordance.

Acceptable implementation:

popover with status/department controls

or a compact filter control integrated with the existing Select/Popover primitive

Do not create a dead button.

Status Select

Options:

All Status

Available

Unavailable

Selecting an option updates the visible cards immediately.

Add Doctor

Button:

+ Add New Doctor

Open a modal/dialog.

The modal is frontend only and should:

show validated fields

support keyboard navigation

support Escape to close

show loading/submission feedback locally

add the new doctor to the local UI state on success

not call a backend

Required minimum fields:

Name

Department

Specialty

Status

Working days

Working hours

Avatar input may be represented with a placeholder/fallback; do not require file upload infrastructure.

7.3 Department tabs

Horizontally scrollable when necessary.

Required tabs:

All

General Medicine

Pediatrics

Cardiology

Orthopedics

Dermatology

Neurology

Additional departments present in mock data should be rendered naturally without breaking the layout.

Behavior:

one selected department at a time

active tab uses the primary teal treatment

inactive tabs remain readable

keyboard accessible

tab list must not cause page-level horizontal scrolling on mobile

7.4 Doctor card grid

Desktop:

4 columns
gap: 20–24px

Tablet:

2 columns

Mobile:

1 column

Recommended Tailwind structure:

grid-cols-1 sm:grid-cols-2 xl:grid-cols-4

Adjust to the existing breakpoints if the repository uses a different responsive convention.

Card anatomy

Each card contains:

status badge

overflow menu

doctor portrait

doctor name

department

shift days

working hours

quick actions

Assign Patient action

Status

Available:

• Available

Unavailable:

• Unavailable

Do not rely on color alone. Include text.

Overflow menu

Use MoreHorizontal.

Actions can include:

View profile

Edit

Copy doctor ID

These can be local/non-persistent UI actions, but they must provide visible feedback rather than being inert.

Doctor navigation

Clicking:

avatar

doctor name

View profile

must navigate to:

/doctor-management/[id]

Do not make the entire card a single nested link if that would create invalid nested interactive elements.

Avatar fallback

The UI must remain correct when the image path does not exist.

Use:

image when available

otherwise initials/fallback avatar

Do not allow a broken image icon to appear in the final UI.

Quick actions

Use:

MessageSquare

Share2

Provide accessible labels.

A share action should use the Web Share API when available and a clipboard fallback otherwise. Show a lightweight success state.

Assign Patient

Light teal background with teal text.

The button opens a local assignment dialog or popover.

No backend call.

8. Directory Data Requirements

Create:

src/data/mock/doctors.ts

Preserve the original supplied doctors, then add enough records to reach 12 total doctors and a 7/5 availability split.

Core shape:

export interface DoctorListItem {
  id: string;
  name: string;
  avatar: string;
  department: string;
  status: DoctorAvailabilityStatus;
  workingDays: string;
  workingHours: string;
  specialty: string;
  experienceYears: number;
}

Use realistic hospital-style mock names and metadata.

Use stable IDs such as:

DR-1021

DR-1022

...

No random values at render time.

9. Doctor Details — /doctor-management/[id]

The details page is a responsive 3-column dashboard.

Desktop:

┌──────────────────────────┬──────────────────────────┬───────────────────────┐
│ Profile / Schedule       │ About / Chart / Patients│ Performance / Stats   │
│                          │                          │ / Feedback             │
└──────────────────────────┴──────────────────────────┴───────────────────────┘

Suggested proportions:

left: 26–30%

center: 42–48%

right: 24–30%

Use CSS Grid.

Do not force equal-width columns when it makes the screenshot composition worse.

Tablet:

2-column layout

sections move in a logical reading order

Mobile:

single column

profile first

performance/stats next

about

chart

patients

schedule

feedback

Preserve strong information hierarchy.

10. Doctor Profile Hero

Left column, top.

Visual treatment:

warm coral/red portrait backdrop frame

rounded container

centered/overlapping doctor portrait

ID badge: #DR-1021

doctor name

specialty

experience

active status

Metadata:

Specialty: Cardiology

Experience: 9+ yrs

Status: Active

The status must have both text and an accessible visual indicator.

11. Appointment Schedule Widget

Left column, below profile.

Header:

Appointment Schedule

with overflow action.

Day selector

Interactive weekday/date strip.

Example:

‹   M   T   W   T   F   ›
    12  13  14  15  16

Selected day:

teal filled circle

white text

The selector must be keyboard accessible and update the displayed schedule.

Schedule items

Each item contains:

initials avatar

patient name

appointment type

time range

trailing chevron

Sample schedule:

Erica Smith — Follow-up — 13:30 - 14:00

Johan Greece — Consultation — 14:00 - 14:30

Maya Patel — Consultation — 14:45 - 15:15

Sara Kim — Consultation — 16:00 - 16:30

Ryan Patel — Telemedicine — 14:45 - 15:15

Lucas Ferreira — Follow-up — 15:30 - 16:00

Fix obvious schedule-data collisions in presentation. Multiple appointments may share time ranges only when the mock data explicitly demonstrates parallel/telemedicine bookings; otherwise keep the day's timeline chronologically coherent.

Items should have hover/focus states but no unnecessary animations.

12. About Card

Middle column, top.

Header actions:

Edit3

Share2

Bio:

Dr. Amelia specializes in interventional cardiology and heart failure management, with a focus on preventive care, advanced imaging, and minimally invasive procedures.

Information grid:

ROOM NUMBER

PHONE NUMBER

EMAIL

DOB

EMERGENCY CONTACT

ADDRESS

Use responsive 3-column / 2-column / 1-column layout as available space changes.

For long values such as email/address:

wrap safely

never overflow the card

preserve readable line height

Copyable information should use visible affordances only when they add value.

13. Patient Overview Chart

Middle column.

Header:

Patient Overview

Legend:

Inpatient

Outpatient

Control:

Last Week ▾

Use Recharts BarChart.

Requirements:

grouped bars

Mon–Sun

accessible labels/tooltip

responsive container

stable axis domain

no chart overflow

consistent visual token colors

show a useful fallback when there is no data

Do not make the chart merely decorative.

14. Assigned Patients Table

Middle column, below chart.

Header row:

title: Patients

search: Search patients

sort: Sort By: Latest

Columns:

checkbox

NAME

CHECK-IN DATE

CONDITION

TREATMENT

Sample rows:

Erica Smith — PT-2035-091 — 12 March 2035 — Acne — Topical & oral medication

Johan Greece — PT-2035-044 — 12 March 2035 — Dermatitis — Anti-inflammatory cream

Maya Patel — PT-2035-175 — 12 March 2035 — Hyperpigmentation — Chemical peel plan

Lucas Ferreira — PT-2035-145 — 10 March 2035 — Psoriasis — Long-term topical therapy

Sara Kim — PT-2035-231 — 09 March 2035 — Eczema — Moisturizer + steroid cream

Behavior

search filters immediately

sorting works

row selection works locally

select-all works

selected-row state is visually obvious

Mobile:

table scrolls horizontally within the table container

page itself must not horizontally overflow

Provide:

empty search state

no-data state

keyboard/focus states

15. Performance Card

Right column, top.

Use a semicircular/radial gauge.

Required values:

satisfaction: 88%

change: +6.2%

satisfied patients: 1,731

Copy:

Satisfied Range

Show:

88%

trend pill ↗ +6.2%

1,731 patients are satisfied. It's increasing than last month.

Improve grammar for the production UI if needed while preserving the intended meaning.

Do not rely on color alone for the trend indicator.

Use Recharts or a clean SVG implementation.

The gauge must resize correctly.

16. Doctor Stat Tiles

Two compact cards:

Total Appointments

icon: Calendar

value: 620

trend: +3%

context: vs last month

Total Patients

icon: Users

value: 410

trend: +6%

context: vs last quarter

Keep number, context, and trend visually distinct.

17. Feedback Widget

Header:

Feedback

with overflow action.

Reviews:

Erica Smith

rating: 4.8

date: 13 March 2035

comment:
Dr. Nina explained every step of my acne treatment clearly, showed before-after expectation of the...

Johan Greece

rating: 5.0

date: 12 March 2035

comment:
I am beyond grateful to my concerns about recurring rashes, adjusted the cream dosage, and...

Maya Patel

rating: 4.9

date: 11 March 2035

comment:
I appreciated how she combined medical expertise with realistic skincare advice to improve my...

Use:

initials avatars

star rating

date

readable review text

consistent item spacing

Use a Star icon rather than Unicode stars when that matches the existing icon system.

18. Error, Empty, Loading, and Not-Found States

Production UI must not only handle the happy path.

Directory loading

Show skeleton cards that match the final card geometry.

Directory no results

When filters return zero results, show:

clear message

reset filters action

Details loading

Show section-level skeletons rather than a blank page.

Doctor not found

For an unknown ID, render a proper not-found state.

Use the existing Next.js notFound() pattern if appropriate.

The state should include:

title

explanation

back to Doctors action

Do not throw an unhandled runtime error.

Chart no data

Show a compact empty state rather than broken axes.

Table no results

Show a clear empty state inside the table container.

19. Accessibility

Treat accessibility as part of the implementation, not a post-processing step.

Requirements:

semantic headings

labels for form controls

accessible names for icon-only buttons

visible keyboard focus

sufficient text contrast

buttons must not be implemented as plain <div> elements

links must navigate as links

dialogs must trap focus correctly using the existing dialog primitive

Escape closes dialogs/menus when appropriate

status cannot be communicated by color alone

charts need meaningful accessible context

table headers must be semantic

tooltips must not be the only source of required information

Do not add custom ARIA roles when native semantics are sufficient.

20. Interaction Rules

Use subtle, product-like states:

hover

focus-visible

pressed

selected

disabled

success

loading

Avoid:

bouncing animations

large motion

auto-playing transitions

decorative motion that distracts from data

Keep interaction feedback around 150–250ms where animation is needed, using existing project motion tokens.

Respect prefers-reduced-motion.

21. Mobile / Responsive Quality

Test at minimum:

1440px

1280px

1024px

768px

390px

360px

Check:

no unexpected page horizontal scroll

no clipped buttons

no broken avatars

no overlapping header controls

no unreadable table content

no overly compressed charts

no excessive whitespace

department tabs remain usable

dialogs fit the viewport

footer wraps correctly

22. Suggested Project Structure

Adapt to the existing repository rather than blindly creating files.

src/
├── app/
│   └── doctor-management/
│       ├── page.tsx
│       └── [id]/
│           └── page.tsx
│
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── DashboardHeader.tsx
│   │   └── Footer.tsx
│   │
│   └── doctors/
│       ├── DoctorToolbar.tsx
│       ├── DepartmentFilterTabs.tsx
│       ├── DoctorCard.tsx
│       ├── DoctorProfileHero.tsx
│       ├── AppointmentScheduleWidget.tsx
│       ├── DoctorAboutCard.tsx
│       ├── PatientOverviewChart.tsx
│       ├── DoctorPatientsTable.tsx
│       ├── DoctorPerformanceGauge.tsx
│       ├── DoctorStatTile.tsx
│       ├── DoctorFeedbackList.tsx
│       └── AddDoctorModal.tsx
│
├── data/
│   └── mock/
│       └── doctors.ts
│
├── types/
│   └── doctor.ts
│
├── hooks/
│   └── useDoctors.ts
│
└── services/
    └── doctor.service.ts

If the repository already has a different but equivalent structure, keep that structure.

23. TypeScript Rules

Strict TypeScript only.

Required:

no any

no @ts-ignore

no unsafe casts to bypass compiler errors

explicit domain interfaces/types

type route params

type component props

type mock data

type chart data

type filter state

Core types:

export type DoctorAvailabilityStatus = "Available" | "Unavailable";

export interface DoctorListItem {
  id: string;
  name: string;
  avatar: string;
  department: string;
  status: DoctorAvailabilityStatus;
  workingDays: string;
  workingHours: string;
  specialty: string;
  experienceYears: number;
}

export interface DoctorScheduleItem {
  id: string;
  patientName: string;
  avatarInitial: string;
  avatarColor: string;
  type: string;
  time: string;
}

export interface DoctorAssignedPatient {
  id: string;
  name: string;
  avatarInitial: string;
  checkInDate: string;
  condition: string;
  treatment: string;
}

export interface DoctorFeedbackItem {
  id: string;
  patientName: string;
  avatarInitial: string;
  rating: number;
  date: string;
  comment: string;
}

export interface DoctorDetail {
  id: string;
  name: string;
  avatar: string;
  department: string;
  specialty: string;
  experienceYears: number;
  status: string;
  bio: string;
  roomNumber: string;
  phone: string;
  email: string;
  dob: string;
  emergencyContact: string;
  address: string;
  performance: {
    satisfactionRate: number;
    changeRate: string;
    satisfiedPatientsCount: number;
  };
  stats: {
    totalAppointments: number;
    appointmentsChange: string;
    totalPatients: number;
    patientsChange: string;
  };
  todaySchedule: DoctorScheduleItem[];
  patientOverviewChart: Array<{
    day: string;
    inpatient: number;
    outpatient: number;
  }>;
  assignedPatients: DoctorAssignedPatient[];
  feedback: DoctorFeedbackItem[];
}

Avoid optional properties unless the UI has a real optional state.

24. Data Layer

Current architecture:

mock data
   ↓
doctor.service.ts
   ↓
useDoctors()
   ↓
UI components

Future architecture:

REST/GraphQL API
   ↓
doctor.service.ts
   ↓
useDoctors()
   ↓
UI components

doctor.service.ts should expose async methods even though data is mocked.

Recommended methods:

getDoctors()
getDoctorById(id)

Do not place mock arrays directly inside page components.

Do not fetch mock data independently in every child component.

25. Client Component Rules

Use "use client" only where state/event handlers require it.

Likely client components:

doctor directory filter area

appointment day selector

patient table search/sort/select

add doctor modal

locally interactive share/assign actions

Keep route pages server-rendered where practical.

Do not mark the entire module as client-only without a concrete reason.

26. Images and Avatars

Use the existing project's image approach.

Expected avatar paths:

/doctors/amelia.jpg
/doctors/rizky.jpg
/doctors/sophia.jpg
/doctors/daniel.jpg
/doctors/nina.jpg
/doctors/arjun.jpg
/doctors/laila.jpg
/doctors/marco.jpg

If assets are unavailable:

do not break the page

use an initials/avatar fallback

preserve the same visual size and spacing

Do not add random external image URLs.

27. Footer

Render on both pages.

Content:

Copyright © 2025 Peterdraw

Links:

Privacy Policy

Term and conditions

Contact

Social links:

X

Instagram

YouTube

LinkedIn

Use existing footer if available.

Footer should be:

subtle

small

muted

aligned with the page shell

responsive on mobile

No broken placeholder links.

28. Production UX Details

These details are mandatory because the goal is a production-ready screen rather than a static screenshot clone.

Consistency

consistent control heights

consistent radii

consistent icon sizing

consistent typography scale

consistent empty/loading/error treatments

Density

The directory should display useful information without making cards feel crowded.

Long content

Test:

long doctor names

long departments

long addresses

long treatment descriptions

long email addresses

Nothing should overflow its card.

Data-driven UI

Do not hard-code filtered counts or derived labels.

Examples:

available count comes from data

unavailable count comes from data

patient search results come from state

department filters are derived from available data where appropriate

Feedback

Every user action must result in one of:

visible state change

navigation

dialog/popover

toast/status message

disabled/loading state

Do not ship dead controls.

29. Recommended Icons

Use lucide-react where these exist:

UserCheck

Calendar

Clock

Mail

Phone

MapPin

Search

Filter

Plus

MoreHorizontal

Star

MessageSquare

Share2

Edit3

TrendingUp

CheckCircle2

XCircle

ChevronLeft

ChevronRight

Users

ChevronRight for row navigation

Prefer aria-label on icon-only buttons.

30. Implementation Sequence

Execute in this order:

Inspect the repository and identify reusable shared components.

Verify the existing Recharts setup.

Create/fix domain types.

Create/fix mock data to 12 doctors with 7 available / 5 unavailable.

Create/fix the async doctor service.

Create/fix the useDoctors client hook.

Implement /doctor-management.

Implement /doctor-management/[id].

Add loading, empty, error, and not-found states.

Add accessibility and keyboard behavior.

Verify mobile/tablet/desktop layouts.

Run lint/typecheck/build using the project's existing scripts.

Fix errors before considering the task complete.

Do not stop after the first visually plausible render.

31. Verification Checklist

Before finalizing, verify all of the following.

Routes

/doctor-management loads

/doctor-management/DR-1021 loads

invalid doctor IDs render a proper not-found state

every doctor card navigates correctly

breadcrumb back navigation works

Directory

exactly 12 mock doctors

exactly 7 available

exactly 5 unavailable

department filtering works

status filtering works

filter controls are interactive

Add New Doctor opens a functional local dialog

cards do not break when images are missing

mobile layout is one column

tablet layout is two columns

desktop layout is four columns

Details

profile hero matches the intended visual hierarchy

schedule day picker works

schedule ordering is sensible

about metadata is responsive

chart renders correctly

patient search works

patient sorting works

patient selection works

performance gauge renders at 88%

trend values are visible

feedback list renders cleanly

Quality

no any

no @ts-ignore

no unhandled runtime errors

no broken image UI

no unintended horizontal page scrolling

icon-only controls have accessible names

keyboard focus is visible

loading states exist

empty states exist

not-found state exists

footer exists on both pages

npm/package-manager lint passes

TypeScript/typecheck passes

production build passes

32. Final Deliverable

The final implementation should look like a real Medlink hospital management product:

visually faithful to the supplied screenshots

polished rather than merely functional

responsive

accessible

data-driven

modular

TypeScript-safe

easy to connect to a backend later

free of dead interactions

free of unnecessary dependency changes

Do not implement backend functionality.

Do not change unrelated application areas.

Finish with a clean, production-ready Doctors Directory and Doctor Details experience.