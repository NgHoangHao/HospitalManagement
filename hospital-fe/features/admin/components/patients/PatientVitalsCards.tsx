"use client";

import React from "react";
import { Droplet, Scale, Thermometer } from "lucide-react";
import { PatientDetail } from "@/features/admin/types/patient";

interface PatientVitalsCardsProps {
  vitals?: PatientDetail["vitals"] | {
    bloodSugar?: string | number | null;
    bodyWeight?: string | number | null;
    weight?: string | number | null;
    temperature?: string | number | null;
  } | null;
}

function parseNumber(val: string | number | null | undefined): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "number") return isNaN(val) ? null : val;
  const match = String(val).match(/[\d.]+/);
  if (!match) return null;
  const num = parseFloat(match[0]);
  return isNaN(num) ? null : num;
}

function formatValue(
  val: string | number | null | undefined,
  unit: string
): { display: string; hasData: boolean; numeric: number | null } {
  const num = parseNumber(val);
  if (num === null || num <= 0) {
    if (typeof val === "string" && val.trim() && val !== "—" && val !== "0") {
      return { display: val, hasData: true, numeric: null };
    }
    return { display: "—", hasData: false, numeric: null };
  }
  return { display: `${num} ${unit}`, hasData: true, numeric: num };
}

export function PatientVitalsCards({ vitals }: PatientVitalsCardsProps) {
  // Blood Sugar Evaluation
  const bs = formatValue(vitals?.bloodSugar, "mg/dL");
  let bsStatus = { text: "Chưa ghi nhận", style: "bg-muted text-muted-foreground border-border" };
  if (bs.hasData) {
    if (bs.numeric !== null) {
      if (bs.numeric < 70) {
        bsStatus = { text: "Thấp", style: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" };
      } else if (bs.numeric <= 140) {
        bsStatus = { text: "Bình thường", style: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" };
      } else {
        bsStatus = { text: "Cao", style: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" };
      }
    } else {
      bsStatus = { text: "Đã cập nhật", style: "bg-secondary text-secondary-foreground border-border" };
    }
  }

  // Body Weight Evaluation
  const weightInput = vitals && "bodyWeight" in vitals ? vitals.bodyWeight : (vitals as { weight?: string | number | null })?.weight;
  const bw = formatValue(weightInput, "kg");
  const bwStatus = bw.hasData
    ? { text: "Ổn định", style: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" }
    : { text: "Chưa ghi nhận", style: "bg-muted text-muted-foreground border-border" };

  // Temperature Evaluation
  const temp = formatValue(vitals?.temperature, "°C");
  let tempStatus = { text: "Chưa ghi nhận", style: "bg-muted text-muted-foreground border-border" };
  if (temp.hasData) {
    if (temp.numeric !== null) {
      if (temp.numeric < 36.0) {
        tempStatus = { text: "Thân nhiệt thấp", style: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" };
      } else if (temp.numeric <= 37.5) {
        tempStatus = { text: "Bình thường", style: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" };
      } else {
        tempStatus = { text: "Sốt cao", style: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" };
      }
    } else {
      tempStatus = { text: "Đã cập nhật", style: "bg-secondary text-secondary-foreground border-border" };
    }
  }

  const vitalsList = [
    {
      title: "Blood Sugar",
      value: bs.display,
      subtitle: "Chỉ số chuẩn: 70 – 140 mg/dL",
      icon: Droplet,
      color: "text-rose-500",
      bgColor: "bg-rose-50 dark:bg-rose-950/30",
      statusText: bsStatus.text,
      statusStyle: bsStatus.style,
    },
    {
      title: "Body Weight",
      value: bw.display,
      subtitle: "Trọng lượng cơ thể hiện tại",
      icon: Scale,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
      statusText: bwStatus.text,
      statusStyle: bwStatus.style,
    },
    {
      title: "Temperature",
      value: temp.display,
      subtitle: "Chỉ số chuẩn: 36.5 – 37.5 °C",
      icon: Thermometer,
      color: "text-amber-500",
      bgColor: "bg-amber-50 dark:bg-amber-950/30",
      statusText: tempStatus.text,
      statusStyle: tempStatus.style,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {vitalsList.map((item) => (
        <div
          key={item.title}
          className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm transition-all hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bgColor} ${item.color} flex-shrink-0 shadow-xs`}
            >
              <item.icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.statusStyle}`}
            >
              {item.statusText}
            </span>
          </div>

          <div className="mt-3.5">
            <p className="text-xs font-medium text-muted-foreground">{item.title}</p>
            <p className="text-2xl font-bold text-foreground tracking-tight mt-1">
              {item.value}
            </p>
            <p className="text-xs text-muted-foreground/80 mt-1">
              {item.subtitle}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

