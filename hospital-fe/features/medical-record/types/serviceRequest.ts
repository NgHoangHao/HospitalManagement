export type ServiceRequestStatus =
  | "ORDERED"
  | "QUEUED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ON_HOLD"
  | "CANCELLED";

export interface ServiceRequest {
  recordServiceId: string;
  medicalRecordId: string;
  recordCode: string | null;

  patientId: string | null;
  patientName: string | null;
  patientPhone: string | null;
  patientDateOfBirth: string | null;
  patientGender: string | null;

  appointmentId: string | null;

  serviceId: string;
  serviceName: string;
  serviceDescription: string | null;
  departmentId: string | null;
  departmentName: string | null;
  price: number | null;

  clinicalReason: string | null;
  instructions: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;

  status: ServiceRequestStatus;

  roomId: string | null;
  roomName: string | null;
  roomNumber: string | null;
  roomFloor: string | null;
  assignedAt: string | null;

  performedBy: string | null;
  performedByName: string | null;
  startedAt: string | null;
  completedAt: string | null;
  completionNotes: string | null;

  testResultId: string | null;

  cancelReason: string | null;
  holdReason: string | null;

  createdAt: string | null;
  updatedAt: string | null;

  billable: boolean;
  waitingMinutes: number | null;
}

export interface ServiceOrderPayload {
  serviceId: string;
  clinicalReason?: string;
  instructions?: string;
  quantity?: number;
}

export interface ServiceCompletePayload {
  completionNotes?: string;
  testType?: string;
  testName?: string;
  interpretation?: string;
}

export const SERVICE_REQUEST_STATUS_LABEL: Record<ServiceRequestStatus, string> = {
  ORDERED: "Awaiting room",
  QUEUED: "In queue",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  ON_HOLD: "On hold",
  CANCELLED: "Cancelled",
};

export const SERVICE_REQUEST_STATUS_STYLE: Record<ServiceRequestStatus, string> = {
  ORDERED: "border-amber-200 bg-amber-50 text-amber-800",
  QUEUED: "border-sky-200 bg-sky-50 text-sky-800",
  IN_PROGRESS: "border-indigo-200 bg-indigo-50 text-indigo-800",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  ON_HOLD: "border-orange-200 bg-orange-50 text-orange-800",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-700",
};

/** Only a performed service may be charged. */
export function isBillable(status: ServiceRequestStatus): boolean {
  return status === "COMPLETED";
}

/** Statuses that still need work, i.e. what a room queue shows. */
export const ACTIVE_SERVICE_STATUSES: ServiceRequestStatus[] = [
  "QUEUED",
  "IN_PROGRESS",
  "ON_HOLD",
];

/** Every status that has not yet been confirmed completed or cancelled. */
export const PENDING_SERVICE_STATUSES: ServiceRequestStatus[] = [
  "ORDERED",
  "QUEUED",
  "IN_PROGRESS",
  "ON_HOLD",
];

export function isServicePending(status: ServiceRequestStatus): boolean {
  return PENDING_SERVICE_STATUSES.includes(status);
}
