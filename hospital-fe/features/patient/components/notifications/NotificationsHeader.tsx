"use client";

import React from "react";
import { Check } from "lucide-react";

interface NotificationsHeaderProps {
  onMarkAllAsRead: () => void;
}

export function NotificationsHeader({
  onMarkAllAsRead,
}: NotificationsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Notification Center
        </h1>
        <p className="text-xs text-slate-500">
          Real-time alerts regarding doctor visits, live queue status, and
          clinical reports
        </p>
      </div>

      <button
        type="button"
        onClick={onMarkAllAsRead}
        className="text-xs text-teal-700 hover:text-teal-800 font-bold self-start sm:self-auto flex items-center gap-1"
      >
        <Check className="w-3.5 h-3.5" />
        <span>Mark all as read</span>
      </button>
    </div>
  );
}

