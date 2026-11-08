"use client";

import React from "react";
import { usePatientNotifications } from "@/features/patient/hooks/usePatientNotifications";
import { NotificationsHeader } from "@/features/patient/components/notifications/NotificationsHeader";
import { NotificationFilterTabs } from "@/features/patient/components/notifications/NotificationFilterTabs";
import { NotificationsList } from "@/features/patient/components/notifications/NotificationsList";

export default function PatientNotificationsPage() {
  const {
    filteredNotifications,
    activeFilter,
    setActiveFilter,
    loading,
    handleMarkAsRead,
    handleMarkAllAsRead,
  } = usePatientNotifications();

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Loading your notifications...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <NotificationsHeader onMarkAllAsRead={handleMarkAllAsRead} />

      <NotificationFilterTabs
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      <NotificationsList
        notifications={filteredNotifications}
        onMarkAsRead={handleMarkAsRead}
      />
    </div>
  );
}
