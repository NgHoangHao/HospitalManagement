import { DashboardStat, AgeChartData, Department, RevenueChartData } from "@/features/admin/types";

export const dashboardStats: DashboardStat[] = [
  {
    title: "Overall Visitors",
    value: "24,580",
    change: "+12%",
    comparison: "vs. yesterday",
    icon: "users",
    iconBgColor: "bg-secondary border border-border",
    trendColor: "text-emerald-600",
  },
  {
    title: "Total Patients",
    value: "8,340",
    change: "+1.5%",
    comparison: "vs. last week",
    icon: "user-plus",
    iconBgColor: "bg-secondary border border-border",
    trendColor: "text-emerald-600",
  },
  {
    title: "Appointments",
    value: "1,275",
    change: "+8%",
    comparison: "vs. yesterday",
    icon: "calendar",
    iconBgColor: "bg-secondary border border-border",
    trendColor: "text-emerald-600",
  },
];

export const ageChartData: AgeChartData[] = [
  { day: "Mon", children: 28, teens: 20, adults: 35 },
  { day: "Tue", children: 32, teens: 25, adults: 40 },
  { day: "Wed", children: 38, teens: 56, adults: 17 },
  { day: "Thu", children: 45, teens: 30, adults: 50 },
  { day: "Fri", children: 36, teens: 42, adults: 28 },
  { day: "Sat", children: 20, teens: 18, adults: 45 },
  { day: "Sun", children: 15, teens: 22, adults: 38 },
];

export const departments: Department[] = [
  { name: "General Medicine", value: 2140, color: "#3abfb1" },
  { name: "Pediatrics", value: 1620, color: "#2d9e92" },
  { name: "Cardiology", value: 1380, color: "#a8e6e1" },
  { name: "Orthopedics", value: 1050, color: "#c5e8e6" },
  { name: "Dermatology", value: 1060, color: "#7dd3cc" },
  { name: "Neurology", value: 1090, color: "#56c4ba" },
];

export const revenueChartData: RevenueChartData[] = [
  { month: "Jan", income: 1200, expense: 700 },
  { month: "Feb", income: 1400, expense: 800 },
  { month: "Mar", income: 1350, expense: 850 },
  { month: "Apr", income: 1500, expense: 900 },
  { month: "May", income: 1450, expense: 870 },
  { month: "Jun", income: 1620, expense: 872 },
  { month: "Jul", income: 1580, expense: 800 },
  { month: "Aug", income: 1700, expense: 750 },
  { month: "Sep", income: 1650, expense: 820 },
  { month: "Oct", income: 1800, expense: 900 },
  { month: "Nov", income: 1750, expense: 880 },
  { month: "Dec", income: 1900, expense: 950 },
];