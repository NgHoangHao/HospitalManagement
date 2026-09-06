import { DashboardStat, AgeChartData, Department, RevenueChartData } from "@/types";

export const dashboardStats: DashboardStat[] = [
  {
    title: "Overall Visitors",
    value: "24,580",
    change: "+12%",
    comparison: "vs. yesterday",
    icon: "users",
    iconBgColor: "bg-denim-50 border border-denim-100",
    trendColor: "text-emerald-600",
  },
  {
    title: "Total Patients",
    value: "8,340",
    change: "+1.5%",
    comparison: "vs. last week",
    icon: "user-plus",
    iconBgColor: "bg-denim-50 border border-denim-100",
    trendColor: "text-emerald-600",
  },
  {
    title: "Appointments",
    value: "1,275",
    change: "+8%",
    comparison: "vs. yesterday",
    icon: "calendar",
    iconBgColor: "bg-denim-50 border border-denim-100",
    trendColor: "text-emerald-600",
  },
];

export const ageChartData: AgeChartData[] = [
  { day: "Mon", children: 12, teens: 8, adults: 25 },
  { day: "Tue", children: 15, teens: 12, adults: 30 },
  { day: "Wed", children: 10, teens: 10, adults: 28 },
  { day: "Thu", children: 18, teens: 15, adults: 35 },
  { day: "Fri", children: 20, teens: 18, adults: 40 },
  { day: "Sat", children: 25, teens: 22, adults: 38 },
  { day: "Sun", children: 15, teens: 10, adults: 22 },
];

export const departments: Department[] = [
  { name: "General Medicine", value: 2140, color: "#174e8d" },
  { name: "Pediatrics", value: 1620, color: "#1b63b1" },
  { name: "Cardiology", value: 1380, color: "#297dce" },
  { name: "Orthopedics", value: 1050, color: "#509ae0" },
  { name: "Dermatology", value: 1060, color: "#8dbcec" },
  { name: "Neurology", value: 1090, color: "#c2daf5" },
];

export const revenueChartData: RevenueChartData[] = [
  { month: "Jan", income: 1200, expense: 800 },
  { month: "Feb", income: 1400, expense: 900 },
  { month: "Mar", income: 1600, expense: 950 },
  { month: "Apr", income: 1500, expense: 850 },
  { month: "May", income: 1800, expense: 1000 },
  { month: "Jun", income: 1900, expense: 1100 },
  { month: "Jul", income: 1700, expense: 1050 },
  { month: "Aug", income: 2000, expense: 1200 },
  { month: "Sep", income: 1850, expense: 1150 },
  { month: "Oct", income: 1950, expense: 1100 },
  { month: "Nov", income: 2100, expense: 1300 },
  { month: "Dec", income: 2200, expense: 1400 },
];