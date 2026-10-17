"use client";

import React from "react";
import {
  Layers,
  CheckCircle2,
  AlertCircle,
  Banknote,
  TrendingUp,
} from "lucide-react";
import { ServiceSummaryStats } from "@/features/admin/types/service";
import { formatVND } from "@/features/admin/services/payment.service";

interface ServiceStatsProps {
  stats: ServiceSummaryStats;
  loading?: boolean;
}

export function ServiceStats({ stats, loading }: ServiceStatsProps) {
  const cards = [
    {
      title: "Total Services",
      value: loading ? "—" : stats.total,
      subtext: "Configured clinical services",
      icon: Layers,
      iconBg: "bg-blue-50 text-blue-600 border-blue-100",
      badge: null,
    },
    {
      title: "Active Services",
      value: loading ? "—" : stats.active,
      subtext: `${stats.activePercentage}% of all catalog offerings`,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      badge: {
        text: `${stats.activePercentage}% active`,
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      },
    },
    {
      title: "Inactive Services",
      value: loading ? "—" : stats.inactive,
      subtext: "Archived or temporarily disabled",
      icon: AlertCircle,
      iconBg: "bg-amber-50 text-amber-600 border-amber-100",
      badge: stats.inactive > 0 ? {
        text: `${stats.inactive} paused`,
        className: "bg-amber-50 text-amber-700 border-amber-200",
      } : null,
    },
    {
      title: "Average Price",
      value: loading ? "—" : formatVND(stats.averagePrice),
      subtext: "Across all available services",
      icon: Banknote,
      iconBg: "bg-teal-50 text-teal-600 border-teal-100",
      badge: {
        text: "Standard fee",
        className: "bg-teal-50 text-teal-700 border-teal-200",
      },
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 w-full">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <div
            key={card.title}
            className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs hover:shadow-sm transition-all"
          >
            {/* Header: Icon & Badge */}
            <div className="flex items-center justify-between mb-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.iconBg}`}
              >
                <IconComponent className="h-4 w-4" aria-hidden="true" />
              </div>

              {card.badge && (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${card.badge.className}`}
                >
                  {card.badge.text}
                </span>
              )}
            </div>

            {/* Title & Metric */}
            <div>
              <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                {card.title}
              </p>
              <p className="text-2xl font-extrabold text-gray-900 mt-0.5 tracking-tight">
                {card.value}
              </p>
            </div>

            {/* Supporting Text */}
            <div className="mt-2 pt-2 border-t border-gray-100 flex items-center gap-1.5 text-[11px] text-gray-500">
              <TrendingUp className="h-3 w-3 text-gray-400 shrink-0" />
              <span className="truncate">{card.subtext}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
