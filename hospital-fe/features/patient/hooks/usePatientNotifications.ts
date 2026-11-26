"use client";

import { useState, useEffect } from "react";
import { notificationService } from "../services/notification.service";
import { NotificationItem } from "../types";

export function usePatientNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationService.getNotifications().then((data) => {
      setNotifications(data);
      setLoading(false);
    });
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await notificationService.markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = async () => {
    for (const n of notifications) {
      if (!n.isRead) {
        await notificationService.markNotificationAsRead(n.id);
      }
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === "ALL") return true;
    return n.type === activeFilter;
  });

  return {
    notifications,
    filteredNotifications,
    activeFilter,
    setActiveFilter,
    loading,
    handleMarkAsRead,
    handleMarkAllAsRead,
  };
}

