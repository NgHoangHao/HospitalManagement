export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: "PATIENT" | "DOCTOR";
  text: string;
  timestamp: string;
  isRead: boolean;
  attachmentUrl?: string;
}

export interface ChatConversation {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorAvatar: string;
  departmentName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: "ACTIVE" | "CLOSED";
}

