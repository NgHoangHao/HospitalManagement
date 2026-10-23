"use client";

import React, { useState } from "react";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BadgeCheck,
  IdCard,
  ShieldCheck,
} from "lucide-react";

import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/60 last:border-0">
      <div className="mt-0.5 h-8 w-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground break-words">{value}</p>
      </div>
    </div>
  );
}

function formatDate(value?: string | null): string {
  if (!value) return "(Chưa cập nhật)";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}/${date.getFullYear()}`;
}

function formatGender(value?: string | null): string {
  if (!value) return "(Chưa cập nhật)";
  const upper = value.toUpperCase();
  if (upper === "MALE") return "Nam";
  if (upper === "FEMALE") return "Nữ";
  if (upper === "OTHER") return "Khác";
  return value;
}

export default function DepartmentManagerProfilePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: currentUser, isLoading } = useCurrentUser();
  const user = currentUser?.data;

  const fullName = user?.fullName ?? "(Chưa cập nhật)";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1200px] w-full mx-auto space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <span>Dashboard</span>
              <span>/</span>
              <span className="font-semibold text-primary">Profile</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
              <IdCard className="h-6 w-6 text-primary" />
              <span>My Profile</span>
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Identity card */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs text-center space-y-3">
                <div className="mx-auto h-24 w-24 rounded-full bg-secondary text-primary flex items-center justify-center text-2xl font-extrabold border-2 border-primary/20">
                  {isLoading ? "" : initials || "DM"}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">{isLoading ? "Loading..." : fullName}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">{user?.email ?? ""}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user?.roles?.join(", ") || "DEPARTMENTMANAGER"}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-primary" />
                  Thông tin tài khoản
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                  <InfoRow icon={Mail} label="Email" value={user?.email ?? "(Chưa cập nhật)"} />
                  <InfoRow icon={Phone} label="Số điện thoại" value={user?.phone ?? "(Chưa cập nhật)"} />
                  <InfoRow icon={Calendar} label="Ngày sinh" value={formatDate(user?.dateOfBirth)} />
                  <InfoRow icon={IdCard} label="Giới tính" value={formatGender(user?.gender)} />
                  <InfoRow icon={MapPin} label="Địa chỉ" value={user?.address ?? "(Chưa cập nhật)"} />
                  <InfoRow
                    icon={Building2}
                    label="Khoa phụ trách"
                    value={user?.departmentName ?? "(Chưa được gán khoa)"}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <p className="text-xs text-muted-foreground">
                  Thông tin được đồng bộ từ hồ sơ nhân sự. Nếu cần thay đổi, vui lòng liên hệ quản trị viên hệ thống.
                </p>
              </div>
            </div>
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
}
