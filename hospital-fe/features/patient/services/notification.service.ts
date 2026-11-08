import { NotificationItem } from "../types";
import { mockNotifications } from "../data/mockData";
import { delay, getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    await delay(100);
    return getFromStorage(STORAGE_KEYS.NOTIFICATIONS, mockNotifications);
  },

  async markNotificationAsRead(id: string): Promise<void> {
    const list = getFromStorage<NotificationItem[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      mockNotifications
    );
    const updated = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, updated);
  },
};

