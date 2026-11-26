"use client";

import React from "react";
import Link from "next/link";
import {
  Bell,
  Clock,
  CreditCard,
  FileText,
  Users,
  ChevronRight,
} from "lucide-react";
import { NotificationItem } from "../../types";

interface NotificationsListProps {
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
}

function getIcon(type: NotificationItem["type"]) {
  switch (type) {
    case "QUEUE":
      return <Users className="w-5 h-5 text-teal-600" />;
    case "BILLING":
      return <CreditCard className="w-5 h-5 text-amber-600" />;
    case "APPOINTMENT":
      return <Clock className="w-5 h-5 text-blue-600" />;
    case "RECORD":
      return <FileText className="w-5 h-5 text-purple-600" />;
  }
}

export function NotificationsList({
  notifications,
  onMarkAsRead,
}: NotificationsListProps) {
  if (notifications.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
        <Bell className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="font-bold text-slate-700">No Notifications Found</h3>
        <p className="text-xs text-slate-400">
          Clinical appointment alerts and medical updates will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
            !n.isRead
              ? "bg-white border-teal-200 shadow-xs ring-1 ring-teal-100"
              : "bg-white/70 border-slate-200 opacity-80"
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center flex-shrink-0 border border-slate-100">
              {getIcon(n.type)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm">{n.title}</h3>
                {!n.isRead && (
                  <span className="w-2 h-2 rounded-full bg-teal-600" />
                )}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {n.message}
              </p>
              <span className="text-[10px] text-slate-400 block pt-1">
                {n.timestamp}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            {n.linkUrl && (
              <Link
                href={n.linkUrl}
                onClick={() => onMarkAsRead(n.id)}
                className="p-2 rounded-xl text-teal-600 hover:bg-teal-50 text-xs font-bold transition-colors flex items-center gap-1"
              >
                <span>View</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

