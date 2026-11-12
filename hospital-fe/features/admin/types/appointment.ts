export type AppointmentStatus =
  | "Completed"
  | "Ongoing"
  | "Scheduled"
  | "Canceled";

export type AppointmentType =
  | "Consultation"
  | "Follow-up"
  | "Surgery"
  | "Telemedicine";

export interface Appointment {
  id: string;
  appointmentCode?: string;
  patientName: string;
  initials: string;
  phone: string;
  doctor: string;
  specialty: string;
  departmentName?: string;
  roomLabel?: string;
  queueNumber?: string;
  type: AppointmentType;
  notes: string;
  date: string;
  time: string;
  status: AppointmentStatus;
}

export interface AppointmentStat {
  title: string;
  value: number;
  change: string;
  description: string;
  trend: "positive" | "negative";
  iconName: "calendar" | "check-circle" | "clock" | "x-circle";
}

export interface AppointmentTrendsData {
  day: string;
  appointments: number;
}

export interface AppointmentTypeCategory {
  type: string;
  percentage: number;
  count: number;
  color: string;
  bars: number;
}
