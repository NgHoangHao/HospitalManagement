export interface NotificationItem {
  id: string;
  type: "APPOINTMENT" | "QUEUE" | "BILLING" | "RECORD";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  linkUrl?: string;
}

