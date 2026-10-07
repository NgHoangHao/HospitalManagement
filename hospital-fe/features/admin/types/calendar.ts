export interface Room {
  id: string;
  name: string;
  location: string;
}

export interface ScheduleItem {
  id: string;
  roomId: string;
  doctorName: string;
  department: string;
  date: string; // YYYY-MM-DD format e.g. "2035-03-17"
  startTime: string; // "HH:MM" e.g. "08:00"
  endTime: string; // "HH:MM" e.g. "12:00"
  notes?: string;
}

export type CalendarViewMode = "week" | "day";

export interface DaySlotInfo {
  dayName: string; // "MON", "TUE", etc.
  dateNum: number; // 17, 18, etc.
  dateStr: string; // "2035-03-17"
  slotCount: number;
}
