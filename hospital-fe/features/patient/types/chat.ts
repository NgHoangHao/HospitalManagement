export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: "PATIENT" | "DOCTOR";
  text: string;
  timestamp: string;
  createdAt?: string;
  isRead: boolean;
  attachmentUrl?: string;
}

export interface ChatConversation {
  id: string;
  patientId?: string;
  patientName?: string;
  patientAvatar?: string;
  doctorId: string;
  doctorName: string;
  doctorAvatar: string;
  specialty?: string;
  departmentName: string;
  lastMessage: string;
  lastMessageTime: string;
  lastMessageAt?: string;
  unreadCount: number;
  status: "ACTIVE" | "CLOSED";
  lastAppointmentDate?: string;
  lastAppointmentStatus?: string;
  counterpartOnline?: boolean;
  counterpartLastSeenAt?: string | null;
}

export interface PresenceUpdate {
  userId: string;
  online: boolean;
  lastSeenAt?: string | null;
}

export type PresenceMap = Record<
  string,
  { online: boolean; lastSeenAt?: string | null }
>;

export interface EligibleChatDoctor {
  doctorId: string;
  doctorName: string;
  doctorAvatar: string;
  specialty?: string;
  departmentName: string;
  lastAppointmentDate?: string;
  lastAppointmentStartTime?: string;
  lastAppointmentTimeSlot?: string;
  lastAppointmentStatus?: string;
  totalAppointments: number;
  conversationId?: string | null;
}

export interface TypingIndicatorPayload {
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: "PATIENT" | "DOCTOR";
  typing: boolean;
}

export interface ReadReceiptPayload {
  conversationId: string;
  readerId: string;
  readerRole: "PATIENT" | "DOCTOR";
  readAt: string;
}
