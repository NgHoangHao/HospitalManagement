"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  Check,
  Clock,
  CreditCard,
  Eye,
  Hash,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  ShieldCheck,
  UserCheck,
  UserRoundX,
} from "lucide-react";
import { AdminUserListItem } from "@/features/admin/types/user";
import { getRoleDisplay } from "@/features/admin/services/user.service";
import { resolveAvatar } from "@/lib/avatar";

interface UserCardProps {
  user: AdminUserListItem;
  onViewModal: (user: AdminUserListItem) => void;
  onEditDoctor?: (user: AdminUserListItem) => void;
  onDeactivateDoctor?: (user: AdminUserListItem) => void;
  onActivateDoctor?: (user: AdminUserListItem) => void;
}

export function UserCard({
  user,
  onViewModal,
  onEditDoctor,
  onDeactivateDoctor,
  onActivateDoctor,
}: UserCardProps) {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"id" | "email" | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [user.avatar]);

  const role = (user.primaryRole ?? "").toUpperCase();
  const roleInfo = getRoleDisplay(role);
  const isActive = user.status === "ACTIVE";
  const displayName = user.fullName?.trim() || "(Unnamed)";
  const avatarUrl = resolveAvatar(user.avatar);

  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "US";

  const detailHref =
    role === "DOCTOR"
      ? `/admin/doctor-management/${user.userId}`
      : role === "PATIENT"
      ? `/admin/patient-management/${user.userId}`
      : null;

  const copyText = (value: string, key: "id" | "email") => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setMenuOpen(false);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Two compact metadata rows matching the DoctorCard info panel
  const infoRows: Array<{ icon: React.ElementType; text: string }> = (() => {
    if (role === "DOCTOR") {
      return [
        {
          icon: Building2,
          text: user.departmentName || user.specialty || "Unassigned department",
        },
        {
          icon: Clock,
          text:
            user.experienceYears != null
              ? `Exp: ${user.experienceYears} yr${user.experienceYears === 1 ? "" : "s"}${
                  user.monthlyTargetHours != null
                    ? ` • ${user.monthlyTargetHours} hrs/mo`
                    : ""
                }`
              : user.licenseNumber || "No license number",
        },
      ];
    }
    if (role === "DEPARTMENT_MANAGER") {
      return [
        {
          icon: Building2,
          text: user.departmentName || "Unassigned department",
        },
        {
          icon: Hash,
          text: user.employeeCode ? `Code: ${user.employeeCode}` : user.phone || "No phone",
        },
      ];
    }
    if (role === "CASHIER") {
      return [
        {
          icon: Hash,
          text: user.employeeCode ? `Code: ${user.employeeCode}` : "Cashier Staff",
        },
        {
          icon: Phone,
          text: user.phone || "No phone",
        },
      ];
    }
    if (role === "ADMIN") {
      return [
        {
          icon: ShieldCheck,
          text: "System Administrator",
        },
        {
          icon: Phone,
          text: user.phone || "No phone",
        },
      ];
    }
    return [
      {
        icon: Phone,
        text: user.phone || "No phone",
      },
      {
        icon: CreditCard,
        text: user.citizenId ? `CCCD: ${user.citizenId}` : "Not verified",
      },
    ];
  })();

  const statusLabel =
    user.status === "ACTIVE"
      ? "Active"
      : user.status === "INACTIVE"
      ? "Inactive"
      : user.status === "FORGOT_PASS"
      ? "Pending"
      : "Deleted";

  return (
    <div className="group relative rounded-2xl border border-border bg-card p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Top Header: Status & Role Badges + Overflow Menu */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isActive ? "bg-status-available" : "bg-status-unavailable"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? "bg-[#00BBA7]" : "bg-[#E05252]"
              }`}
            />
            <span>{statusLabel}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${roleInfo.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${roleInfo.dotClass}`} />
            {roleInfo.shortLabel}
          </span>
        </div>

        {/* Overflow Menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            aria-label={`Actions for ${displayName}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-48 rounded-xl border border-border bg-card p-1.5 shadow-lg z-20 space-y-0.5">
              {detailHref ? (
                <Link
                  href={detailHref}
                  className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium"
                  onClick={() => setMenuOpen(false)}
                >
                  View Profile
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onViewModal(user);
                  }}
                  className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium cursor-pointer"
                >
                  View Details
                </button>
              )}

              {role === "DOCTOR" && onEditDoctor && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEditDoctor(user);
                  }}
                  className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium cursor-pointer"
                >
                  Edit Details
                </button>
              )}

              <button
                type="button"
                onClick={() => copyText(user.userId, "id")}
                className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium cursor-pointer"
              >
                Copy ID ({user.userId.slice(0, 8)}...)
              </button>

              {role === "DOCTOR" && isActive && onDeactivateDoctor && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeactivateDoctor(user);
                  }}
                  className="flex items-center gap-2 w-full rounded-lg px-3 py-1.5 text-xs text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium cursor-pointer transition-colors pt-1.5 border-t border-border/50"
                >
                  <UserRoundX className="h-3.5 w-3.5" />
                  <span>Deactivate Doctor</span>
                </button>
              )}

              {role === "DOCTOR" && !isActive && onActivateDoctor && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onActivateDoctor(user);
                  }}
                  className="flex items-center gap-2 w-full rounded-lg px-3 py-1.5 text-xs text-left text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 font-medium cursor-pointer transition-colors pt-1.5 border-t border-border/50"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Activate Doctor</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Avatar & User Info */}
      <div className="flex flex-col items-center text-center space-y-3 mb-5">
        {detailHref ? (
          <Link
            href={detailHref}
            className="relative h-20 w-20 rounded-full overflow-hidden bg-secondary flex items-center justify-center border-2 border-primary/20 group-hover:border-primary transition-colors"
          >
            {!imgError && avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                fill
                unoptimized
                className="object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <span className="text-xl font-bold text-primary">{initials}</span>
            )}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onViewModal(user)}
            className="relative h-20 w-20 rounded-full overflow-hidden bg-secondary flex items-center justify-center border-2 border-primary/20 group-hover:border-primary transition-colors cursor-pointer"
          >
            {!imgError && avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={displayName}
                fill
                unoptimized
                className="object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <span className="text-xl font-bold text-primary">{initials}</span>
            )}
          </button>
        )}

        <div className="min-w-0 w-full">
          {detailHref ? (
            <Link
              href={detailHref}
              className="font-bold text-base text-foreground hover:text-primary transition-colors line-clamp-1"
            >
              {displayName}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onViewModal(user)}
              className="font-bold text-base text-foreground hover:text-primary transition-colors line-clamp-1 cursor-pointer mx-auto"
            >
              {displayName}
            </button>
          )}
          <p className="text-xs text-muted-foreground mt-0.5 truncate" title={user.email}>
            {user.email}
          </p>
        </div>

        {/* Role-specific info block */}
        <div className="w-full bg-muted/40 rounded-xl p-2.5 space-y-1.5 text-xs text-muted-foreground text-left">
          {infoRows.map((row, idx) => {
            const Icon = row.icon;
            return (
              <div key={idx} className="flex items-center gap-2 min-w-0">
                <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">{row.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Actions Row */}
      <div className="flex items-center gap-2 pt-2 border-t border-border/40">
        <button
          type="button"
          onClick={() => copyText(user.email, "email")}
          className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer flex-1 flex justify-center items-center"
          aria-label={`Copy email for ${displayName}`}
          title="Copy Email"
        >
          {copiedKey === "email" ? (
            <Check className="h-4 w-4 text-emerald-600" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
        </button>

        {role === "DOCTOR" && onEditDoctor && (
          <button
            type="button"
            onClick={() => onEditDoctor(user)}
            className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer flex-1 flex justify-center items-center"
            aria-label={`Edit ${displayName}`}
            title="Edit Doctor"
          >
            <Pencil className="h-4 w-4" />
          </button>
        )}

        {detailHref ? (
          <Link
            href={detailHref}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground hover:bg-primary hover:text-white transition-all duration-150 flex-[2]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>View Profile</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onViewModal(user)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground hover:bg-primary hover:text-white transition-all duration-150 cursor-pointer flex-[2]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>View Details</span>
          </button>
        )}
      </div>

      {/* Feedback Toast */}
      {copiedKey && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 text-white text-[11px] px-3 py-1 shadow-md z-30">
          {copiedKey === "id" ? "Copied User ID!" : "Copied Email!"}
        </div>
      )}
    </div>
  );
}
