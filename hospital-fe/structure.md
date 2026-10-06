src/
│
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   │
│   │   ├── doctors/
│   │   │   ├── page.tsx
│   │   │   ├── create/
│   │   │   │   └── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── shifts/
│   │   │   └── page.tsx
│   │   │
│   │   ├── rooms/
│   │   │   └── page.tsx
│   │   │
│   │   └── schedules/
│   │       └── page.tsx
│   │
│   ├── layout.tsx
│   ├── error.tsx
│   ├── not-found.tsx
│   └── globals.css
│
├── features/
│   │
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── schemas/
│   │   └── types/
│   │
│   ├── doctors/
│   │   ├── components/
│   │   │   ├── doctor-table.tsx
│   │   │   ├── doctor-form.tsx
│   │   │   └── doctor-detail.tsx
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── schemas/
│   │   └── types/
│   │
│   ├── shifts/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── rooms/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   │
│   └── schedules/
│       ├── components/
│       │   ├── schedule-calendar.tsx
│       │   ├── schedule-table.tsx
│       │   ├── schedule-filter.tsx
│       │   └── generate-schedule-dialog.tsx
│       │
│       ├── hooks/
│       │   ├── use-schedules.ts
│       │   └── use-generate-schedule.ts
│       │
│       ├── services/
│       │   └── schedule-service.ts
│       │
│       ├── schemas/
│       │   └── generate-schedule-schema.ts
│       │
│       └── types/
│           └── schedule.ts
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── feedback/
│
├── lib/
│   ├── axios.ts
│   ├── query-client.ts
│   ├── auth.ts
│   └── utils.ts
│
├── stores/
│   └── auth-store.ts
│
├── hooks/
│   └── use-debounce.ts
│
├── types/
│   ├── api.ts
│   └── common.ts
│
└── config/
    └── env.ts