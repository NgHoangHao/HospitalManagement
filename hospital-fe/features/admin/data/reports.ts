import { Report } from "@/features/admin/types";

export const reports: Report[] = [
  {
    id: "1",
    title: "Medication stock running low in Pharmacy",
    time: "5m ago",
    icon: "alert-triangle",
    iconColor: "text-amber-500",
  },
  {
    id: "2",
    title: "System lag on Outpatient Registration",
    description: "Eliana Marks (Front Desk)",
    time: "19h ago",
    icon: "cpu",
    iconColor: "text-blue-500",
  },
  {
    id: "3",
    title: "Air conditioning error in ICU ward",
    description: "Eduardo Huarez (Maintenance Team)",
    time: "Yesterday",
    icon: "thermometer",
    iconColor: "text-red-500",
  },
  {
    id: "4",
    title: "Broken wheelchair near Emergency entrance",
    description: "Andrew Feigh (Hospital Staff)",
    time: "Yesterday",
    icon: "wheelchair",
    iconColor: "text-orange-500",
  },
];