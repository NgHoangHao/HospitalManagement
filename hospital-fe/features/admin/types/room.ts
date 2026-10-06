export type RoomStatus = "Available" | "Occupied" | "Maintenance" | "Reserved";
export type RoomType =
  | "General Ward"
  | "ICU"
  | "Operating Theatre"
  | "Recovery"
  | "Consultation"
  | "Emergency";

export interface Room {
  id: string;
  number: string;
  floor: number;
  wing: string;
  type: RoomType;
  status: RoomStatus;
  capacity: number;
  occupied: number;
  patient?: string;
  doctor?: string;
  dept?: string;
  admittedDate?: string;
  nextAvailable?: string;
  equipment: string[];
  notes?: string;
}

export type TypeFilterOption = "All" | RoomType;
export type StatusFilterOption = "All" | RoomStatus;
export type FloorFilterOption = "All" | number;
export type ViewMode = "grid" | "list";

export interface StatusConfigItem {
  dot: string;
  badge: string;
  label: string;
}
