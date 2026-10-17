export interface DashboardStat {
  title: string;
  value: string;
  change: string;
  comparison: string;
  icon: string;
  iconBgColor: string;
  trendColor: string;
}

export interface Patient {
  id: string;
  name: string;
  patientId: string;
  doctor: string;
  specialty: string;
  appointmentType: string;
  date: string;
  time: string;
  status: "completed" | "scheduled" | "cancelled";
}

export interface Appointment {
  id: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  specialty: string;
  appointmentType: string;
  date: string;
  time: string;
  status: "completed" | "scheduled" | "cancelled";
}

export interface Report {
  id: string;
  title: string;
  description?: string;
  reporter?: string;
  time: string;
  icon: string;
  iconColor: string;
}

export interface Department {
  name: string;
  value: number;
  color: string;
}

export interface Activity {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: string;
  iconColor: string;
}

export interface AgendaEvent {
  id: string;
  day: string;
  date: string;
  type: string;
  title: string;
  time: string;
  color: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  startTime: string;
  endTime: string;
  status: "available" | "unavailable";
  avatar?: string;
}

export interface DoctorScheduleSummary {
  allDoctors: number;
  available: number;
  unavailable: number;
}

export interface AgeChartData {
  day: string;
  children: number;
  teens: number;
  adults: number;
}

export interface RevenueChartData {
  month: string;
  income: number;
  expense: number;
}

export * from "./room";
export * from "./patient";
export * from './doctor';
export * from './service';