import {
  CalendarPlus,
  Users,
  CreditCard,
  FileText,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";

export const dashboardQuickActions = [
  {
    href: "/patient/appointments/booking",
    label: "Book Appointment",
    desc: "Select specialty & doctor",
    icon: CalendarPlus,
  },
  {
    href: "/patient/queue",
    label: "Live Queue Board",
    desc: "Real-time ticket caller",
    icon: Users,
    badge: "Live",
  },
  {
    href: "/patient/billing",
    label: "Billing & Invoices",
    desc: "Two-phase payments",
    icon: CreditCard,
  },
  {
    href: "/patient/records",
    label: "Medical Records",
    desc: "Prescriptions & lab results",
    icon: FileText,
  },
  {
    href: "/patient/chat",
    label: "Doctor Consult",
    desc: "Post-visit messaging",
    icon: MessageSquare,
  },
  {
    href: "/patient/profile",
    label: "Health Profile",
    desc: "National ID & insurance",
    icon: ShieldCheck,
  },
];

