import {
  Department,
  StaffBreakdown,
  DepartmentStat,
} from "@/features/admin/types/department";

export const mockDepartmentStats: DepartmentStat[] = [
  {
    title: "Total Departments",
    value: "8",
    subtext: "with 1,475 staff in total",
    iconName: "building",
  },
  {
    title: "Total Specialties",
    value: "24",
    subtext: "with 73 average staff per doctor",
    iconName: "specialty",
  },
  {
    title: "Average Team per Department",
    value: "45",
    subtext: "increase +2.4% than last year",
    iconName: "users",
    trend: "+2.4%",
  },
];

export const mockStaffBreakdown: StaffBreakdown[] = [
  {
    department: "Medicine",
    supportStaff: 16,
    specialists: 0,
    nurses: 18,
    doctors: 27,
  },
  {
    department: "Pediatrics",
    supportStaff: 13,
    specialists: 8,
    nurses: 0,
    doctors: 10,
  },
  {
    department: "Cardiology",
    supportStaff: 0,
    specialists: 22,
    nurses: 6,
    doctors: 16,
  },
  {
    department: "Orthopedics",
    supportStaff: 0,
    specialists: 27,
    nurses: 25,
    doctors: 27,
  },
  {
    department: "Dermatology",
    supportStaff: 9,
    specialists: 0,
    nurses: 10,
    doctors: 14,
  },
  {
    department: "Neurology",
    supportStaff: 10,
    specialists: 0,
    nurses: 15,
    doctors: 11,
  },
  {
    department: "Radiology",
    supportStaff: 6,
    specialists: 6,
    nurses: 5,
    doctors: 6,
  },
  {
    department: "Care",
    supportStaff: 0,
    specialists: 31,
    nurses: 21,
    doctors: 26,
  },
];

export const mockDepartments: Department[] = [
  {
    id: "dept-001",
    name: "General Medicine",
    location: "Main Building – 2nd Floor",
    staffCount: 24,
    description:
      "Handles routine check-ups, acute illnesses, and chronic disease management with integrated access to diagnostics and referrals.",
    image: "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "AH", bgColor: "bg-teal-100", textColor: "text-teal-800" },
      { initials: "RP", bgColor: "bg-amber-100", textColor: "text-amber-800" },
      { initials: "SL", bgColor: "bg-blue-100", textColor: "text-blue-800" },
    ],
  },
  {
    id: "dept-002",
    name: "Pediatrics",
    location: "Children's Wing – 3rd Floor",
    staffCount: 20,
    description:
      "Dedicated to infants, children, and adolescents with child-friendly rooms and family-focused care.",
    image: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "CW", bgColor: "bg-pink-100", textColor: "text-pink-800" },
      { initials: "DO", bgColor: "bg-purple-100", textColor: "text-purple-800" },
      { initials: "ES", bgColor: "bg-teal-100", textColor: "text-teal-800" },
    ],
  },
  {
    id: "dept-003",
    name: "Cardiology",
    location: "Heart Center – 4th Floor",
    staffCount: 22,
    description:
      "Specializes in heart disease prevention, diagnosis, and intervention with access to advanced monitoring and imaging.",
    image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "AP", bgColor: "bg-rose-100", textColor: "text-rose-800" },
      { initials: "BK", bgColor: "bg-teal-100", textColor: "text-teal-800" },
      { initials: "FR", bgColor: "bg-emerald-100", textColor: "text-emerald-800" },
    ],
  },
  {
    id: "dept-004",
    name: "Orthopedics",
    location: "Surgical Block – 3rd Floor",
    staffCount: 22,
    description:
      "Focuses on bone, joint, and muscle conditions, including trauma cases and post-operative rehabilitation.",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "DW", bgColor: "bg-indigo-100", textColor: "text-indigo-800" },
      { initials: "GH", bgColor: "bg-teal-100", textColor: "text-teal-800" },
      { initials: "HW", bgColor: "bg-amber-100", textColor: "text-amber-800" },
    ],
  },
  {
    id: "dept-005",
    name: "Dermatology",
    location: "Outpatient Clinic – 2nd Floor",
    staffCount: 16,
    description:
      "Provides medical and cosmetic skin treatments for acne, allergies, chronic rashes, and aesthetic procedures.",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "NA", bgColor: "bg-purple-100", textColor: "text-purple-800" },
      { initials: "IM", bgColor: "bg-teal-100", textColor: "text-teal-800" },
      { initials: "JS", bgColor: "bg-rose-100", textColor: "text-rose-800" },
    ],
  },
  {
    id: "dept-006",
    name: "Neurology",
    location: "Neuro Center – 5th Floor",
    staffCount: 19,
    description:
      "Manages brain, nerve, and spinal disorders with coordinated diagnostic tests and long-term follow-up plans.",
    image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "MV", bgColor: "bg-blue-100", textColor: "text-blue-800" },
      { initials: "RW", bgColor: "bg-teal-100", textColor: "text-teal-800" },
      { initials: "AH", bgColor: "bg-amber-100", textColor: "text-amber-800" },
    ],
  },
  {
    id: "dept-007",
    name: "Radiology",
    location: "Diagnostic Wing – 1st Floor",
    staffCount: 18,
    description:
      "Supports all departments with X-ray, CT, MRI, and ultrasound imaging, integrated directly with Medlink reports.",
    image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "SL", bgColor: "bg-emerald-100", textColor: "text-emerald-800" },
      { initials: "BK", bgColor: "bg-teal-100", textColor: "text-teal-800" },
      { initials: "CW", bgColor: "bg-indigo-100", textColor: "text-indigo-800" },
    ],
  },
  {
    id: "dept-008",
    name: "Maternity Care",
    location: "Maternity Tower – 4th & 5th Floor",
    staffCount: 25,
    description:
      "Covers prenatal care, delivery, and newborn services with specialized neonatal support and family-centered rooms.",
    image: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=600&q=80",
    avatars: [
      { initials: "ES", bgColor: "bg-pink-100", textColor: "text-pink-800" },
      { initials: "GH", bgColor: "bg-purple-100", textColor: "text-purple-800" },
      { initials: "AP", bgColor: "bg-teal-100", textColor: "text-teal-800" },
    ],
  },
];
