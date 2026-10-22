// ── Backend contract ─────────────────────────────────────────────────────────
// Mirrors com.example.HospitalBE.room.dto.response.RoomResponse
// and com.example.HospitalBE.room.enums.{RoomType, RoomStatus}

export type RoomType =
  | "CONSULTATION"
  | "TREATMENT"
  | "LAB"
  | "SURGERY"
  | "OTHER";

export type RoomStatus = "ACTIVE" | "INACTIVE";

export interface RoomResponse {
  roomId: string;
  roomName: string;
  roomNumber: string;
  floor: string;
  departmentId: string | null;
  roomType: RoomType;
  status: RoomStatus;
  capacity: number;
}

// ── UI model ─────────────────────────────────────────────────────────────────
// The API only exposes departmentId, so the department name is resolved
// client-side from GET /api/v1/departments/get-all for display purposes.
export interface Room extends RoomResponse {
  departmentName?: string;
}

// ── Requests ─────────────────────────────────────────────────────────────────
// The BE DTO also declares a `description` field (not persisted on the Room
// entity yet), so the service sends a derived value to satisfy the contract.
export interface RoomRequest {
  roomName: string;
  roomNumber: string;
  floor: string;
  departmentId: string | null;
  roomType: RoomType;
  status: RoomStatus;
  capacity: number;
  description?: string;
}

export type CreateRoomRequest = RoomRequest;
export type UpdateRoomRequest = RoomRequest;

// ── Filters / view state ─────────────────────────────────────────────────────
export type RoomStatusFilter = "ALL" | RoomStatus;
export type RoomTypeFilter = "ALL" | RoomType;
export type FloorFilter = "ALL" | string;
export type ViewMode = "grid" | "list";

export interface StatusConfigItem {
  dot: string;
  badge: string;
  label: string;
}

export interface RoomTypeConfigItem {
  label: string;
  color: string;
  bg: string;
}

// ── Derived view data ────────────────────────────────────────────────────────
export interface RoomSummaryStats {
  total: number;
  active: number;
  inactive: number;
  /** Total number of doctors that can be scheduled across all rooms. */
  totalDoctorSlots: number;
  floorCount: number;
  activePercentage: number;
}

export interface RoomTypeBreakdownItem {
  type: RoomType;
  total: number;
  active: number;
}
