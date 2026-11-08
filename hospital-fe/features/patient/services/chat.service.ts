import { ChatConversation, ChatMessage } from "../types";
import {
  mockPatientProfile,
  mockConversations,
  mockChatMessages,
} from "../data/mockData";
import { delay, getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

export const chatService = {
  async getChatConversations(): Promise<ChatConversation[]> {
    await delay(150);
    return mockConversations;
  },

  async getChatMessages(conversationId: string): Promise<ChatMessage[]> {
    await delay(100);
    const allMessages = getFromStorage(STORAGE_KEYS.CHATS, mockChatMessages);
    return allMessages[conversationId] || [];
  },

  async sendChatMessage(
    conversationId: string,
    text: string
  ): Promise<ChatMessage> {
    await delay(150);
    const allMessages = getFromStorage<Record<string, ChatMessage[]>>(
      STORAGE_KEYS.CHATS,
      mockChatMessages
    );
    const convList = allMessages[conversationId] || [];

    const newMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      conversationId,
      senderId: mockPatientProfile.id,
      senderName: mockPatientProfile.fullName,
      senderRole: "PATIENT",
      text,
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isRead: true,
    };

    allMessages[conversationId] = [...convList, newMsg];
    saveToStorage(STORAGE_KEYS.CHATS, allMessages);
    return newMsg;
  },
};

