import {
  AppointmentStat,
  AppointmentTrendsData,
  AppointmentTypeCategory,
} from "@/features/admin/types/appointment";

export const mockAppointmentStats: AppointmentStat[] = [
  {
    title: "Today's Appointments",
    value: 52,
    change: "+2.45%",
    description: "The available bed capacity is 180",
    trend: "positive",
    iconName: "calendar",
  },
  {
    title: "Completed",
    value: 28,
    change: "+0.5%",
    description: "The incomplete appointments are 24",
    trend: "positive",
    iconName: "check-circle",
  },
  {
    title: "Ongoing",
    value: 18,
    change: "+0.25%",
    description: "The performance is slower than yesterday",
    trend: "negative",
    iconName: "clock",
  },
  {
    title: "Canceled",
    value: 6,
    change: "+1.3%",
    description: "The performance is higher than yesterday",
    trend: "positive",
    iconName: "x-circle",
  },
];

export const mockAppointmentTrends: AppointmentTrendsData[] = [
  { day: "Mon", appointments: 30 },
  { day: "Tue", appointments: 38 },
  { day: "Wed", appointments: 28 },
  { day: "Thu", appointments: 40 },
  { day: "Fri", appointments: 35 },
  { day: "Sat", appointments: 55 },
  { day: "Sun", appointments: 32 },
];

export const mockAppointmentTypeCategories: AppointmentTypeCategory[] = [
  {
    type: "Consultation",
    percentage: 50,
    count: 26,
    color: "#0D9488", // Teal 600
    bars: 16,
  },
  {
    type: "Follow-up",
    percentage: 25,
    count: 13,
    color: "#14B8A6", // Teal 500
    bars: 12,
  },
  {
    type: "Surgery",
    percentage: 15,
    count: 8,
    color: "#2DD4BF", // Teal 400
    bars: 7,
  },
  {
    type: "Telemedicine",
    percentage: 10,
    count: 5,
    color: "#99F6E4", // Teal 200
    bars: 5,
  },
];
