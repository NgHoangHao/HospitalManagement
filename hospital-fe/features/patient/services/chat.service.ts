import { Client } from "@stomp/stompjs";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  API_ORIGIN,
  DEFAULT_AVATAR,
  DEFAULT_DOCTOR_AVATAR,
  resolveAvatar,
} from "@/lib/avatar";
import { tokenManager } from "@/lib/token-manager";
import {
  ChatConversation,
  ChatMessage,
  EligibleChatDoctor,
  PresenceUpdate,
  ReadReceiptPayload,
} from "../types";

export const WS_BROKER_URL = `${API_ORIGIN.replace(/^http/i, "ws")}/ws`;

function normalizeConversation(dto: ChatConversation): ChatConversation {
  return {
    ...dto,
    id: String(dto.id),
    doctorId: String(dto.doctorId || ""),
    patientId: dto.patientId ? String(dto.patientId) : undefined,
    doctorName: dto.doctorName || "Doctor",
    patientName: dto.patientName || "Patient",
    doctorAvatar: resolveAvatar(dto.doctorAvatar) || DEFAULT_DOCTOR_AVATAR,
    patientAvatar: resolveAvatar(dto.patientAvatar) || DEFAULT_AVATAR,
    departmentName: dto.departmentName || "General Medicine",
    lastMessage: dto.lastMessage || "No messages yet",
    lastMessageTime: dto.lastMessageTime || "",
    unreadCount: Number(dto.unreadCount ?? 0),
    status: dto.status || "ACTIVE",
  };
}

function normalizeMessage(dto: ChatMessage): ChatMessage {
  return {
    ...dto,
    id: String(dto.id),
    conversationId: String(dto.conversationId),
    senderId: String(dto.senderId || ""),
    senderName: dto.senderName || "",
    senderRole: dto.senderRole || "PATIENT",
    text: dto.text || "",
    timestamp: dto.timestamp || "",
    isRead: Boolean(dto.isRead),
  };
}

function normalizeEligibleDoctor(dto: EligibleChatDoctor): EligibleChatDoctor {
  return {
    ...dto,
    doctorId: String(dto.doctorId),
    doctorName: dto.doctorName || "Doctor",
    doctorAvatar: resolveAvatar(dto.doctorAvatar) || DEFAULT_DOCTOR_AVATAR,
    departmentName: dto.departmentName || "General Medicine",
    totalAppointments: Number(dto.totalAppointments ?? 1),
    conversationId: dto.conversationId ? String(dto.conversationId) : null,
  };
}

export const chatService = {
  /**
   * Fetches all doctors who have had an appointment with the current patient.
   */
  async getEligibleDoctors(): Promise<EligibleChatDoctor[]> {
    const res = await api.get<ApiResponse<EligibleChatDoctor[]>>(
      "/chat/eligible-doctors"
    );
    const list = res.data.data || [];
    return list.map(normalizeEligibleDoctor);
  },

  /**
   * Fetches all conversations for the current user (patient or doctor).
   */
  async getChatConversations(): Promise<ChatConversation[]> {
    const res = await api.get<ApiResponse<ChatConversation[]>>(
      "/chat/conversations"
    );
    const list = res.data.data || [];
    return list.map(normalizeConversation);
  },

  /**
   * Creates or gets a conversation with a doctor who has had an appointment with the patient.
   */
  async createOrGetConversation(params: {
    doctorId?: string;
    patientId?: string;
  }): Promise<ChatConversation> {
    const res = await api.post<ApiResponse<ChatConversation>>(
      "/chat/conversations",
      params
    );
    return normalizeConversation(res.data.data);
  },

  /**
   * Current online status of every user the caller has a conversation with.
   */
  async getPresence(): Promise<PresenceUpdate[]> {
    const res = await api.get<ApiResponse<PresenceUpdate[]>>("/chat/presence");
    return (res.data.data || []).map((p) => ({
      ...p,
      userId: String(p.userId),
    }));
  },

  /**
   * Fetches message history for a conversation and marks incoming unread messages as read.
   */
  async getChatMessages(conversationId: string): Promise<ChatMessage[]> {
    const res = await api.get<ApiResponse<ChatMessage[]>>(
      `/chat/conversations/${encodeURIComponent(conversationId)}/messages`
    );
    const list = res.data.data || [];
    return list.map(normalizeMessage);
  },

  /**
   * Sends a chat message via REST API (also broadcasted by backend over STOMP).
   */
  async sendChatMessage(
    conversationId: string,
    text: string,
    attachmentUrl?: string
  ): Promise<ChatMessage> {
    const res = await api.post<ApiResponse<ChatMessage>>(
      `/chat/conversations/${encodeURIComponent(conversationId)}/messages`,
      {
        conversationId,
        text,
        attachmentUrl,
      }
    );
    return normalizeMessage(res.data.data);
  },

  /**
   * Marks all incoming messages in a conversation as read via REST API.
   */
  async markConversationAsRead(
    conversationId: string
  ): Promise<ReadReceiptPayload> {
    const res = await api.put<ApiResponse<ReadReceiptPayload>>(
      `/chat/conversations/${encodeURIComponent(conversationId)}/read`
    );
    return res.data.data;
  },

  /**
   * Creates a configured STOMP over WebSocket client with automatic JWT header injection.
   */
  createStompClient(callbacks: {
    onConnect?: (client: Client) => void;
    onDisconnect?: () => void;
    onError?: (err: string) => void;
  }): Client {
    const client = new Client({
      brokerURL: WS_BROKER_URL,
      reconnectDelay: 4000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      beforeConnect: () => {
        const token = tokenManager.getAccessToken();
        client.connectHeaders = token
          ? { Authorization: `Bearer ${token}` }
          : {};
      },
      onConnect: () => {
        callbacks.onConnect?.(client);
      },
      onDisconnect: () => {
        callbacks.onDisconnect?.();
      },
      onWebSocketClose: () => {
        callbacks.onDisconnect?.();
      },
      onStompError: (frame) => {
        callbacks.onError?.(
          frame.headers["message"] || "STOMP connection error"
        );
      },
    });

    return client;
  },

  normalizeConversation,
  normalizeMessage,
};
