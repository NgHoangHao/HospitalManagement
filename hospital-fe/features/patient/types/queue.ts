export interface QueueTicket {
  ticketNumber: string; // e.g. "A-12"
  appointmentId: string;
  patientName: string;
  doctorName: string;
  departmentName: string;
  roomNumber: string;
  floor: string;
  currentServing: string; // e.g. "A-09"
  patientsAhead: number;
  estimatedWaitMinutes: number;
  status: "WAITING" | "CALLING" | "IN_CONSULTATION" | "COMPLETED";
  issuedAt: string;
}

