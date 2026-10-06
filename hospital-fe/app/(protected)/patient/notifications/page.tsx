"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Users,
  ChevronRight,
  Check,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { NotificationItem } from "@/features/patient/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientService.getNotifications().then((data) => {
      setNotifications(data);
      setLoading(false);
    });
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await patientService.markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = async () => {
    for (const n of notifications) {
      if (!n.isRead) {
        await patientService.markNotificationAsRead(n.id);
      }
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === "ALL") return true;
    return n.type === activeFilter;
  });

  const getIcon = (type: NotificationItem["type"]) => {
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
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Notification Center</h1>
          <p className="text-xs text-slate-500">Real-time alerts regarding doctor visits, live queue status, and clinical reports</p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllAsRead}
          className="text-xs text-teal-700 hover:text-teal-800 font-bold self-start sm:self-auto flex items-center gap-1"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* Categories Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        {[
          { key: "ALL", label: "All" },
          { key: "QUEUE", label: "Live Queue" },
          { key: "BILLING", label: "Billing & Payments" },
          { key: "APPOINTMENT", label: "Appointments" },
          { key: "RECORD", label: "Clinical Records" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveFilter(t.key)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeFilter === t.key
                ? "bg-teal-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map((n) => (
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
                  <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-slate-400 block pt-1">{n.timestamp}</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                {n.linkUrl && (
                  <Link
                    href={n.linkUrl}
                    onClick={() => handleMarkAsRead(n.id)}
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
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-700">No Notifications Found</h3>
          <p className="text-xs text-slate-400">Clinical appointment alerts and medical updates will appear here.</p>
        </div>
      )}
    </div>
  );
}
