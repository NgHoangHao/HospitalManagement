"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Pencil, UserCheck, UserRoundX } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PatientStatusBadge } from "@/features/admin/components/patients/PatientStatusBadge";
import { getRoleDisplay } from "@/features/admin/services/user.service";
import { AdminUserListItem } from "@/features/admin/types/user";
import { resolveAvatar } from "@/lib/avatar";

interface UsersTableProps {
  users: AdminUserListItem[];
  onViewModal: (user: AdminUserListItem) => void;
  onEditDoctor?: (user: AdminUserListItem) => void;
  onDeactivateDoctor?: (user: AdminUserListItem) => void;
  onActivateDoctor?: (user: AdminUserListItem) => void;
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "US";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase() || "US";
}

function formatGenderAge(
  gender: string | null | undefined,
  dateOfBirth: string | null | undefined
): string {
  const symbol =
    gender === "MALE" ? "♂" : gender === "FEMALE" ? "♀" : gender === "OTHER" ? "⚧" : "";

  let ageText = "";
  if (dateOfBirth) {
    const dob = new Date(dateOfBirth);
    if (!Number.isNaN(dob.getTime())) {
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      if (age >= 0) ageText = String(age);
    }
  }

  if (!symbol && !ageText) return "—";
  return [symbol, ageText].filter(Boolean).join(" ");
}

function formatCreatedAt(raw: string | null | undefined): string {
  if (!raw) return "—";
  return raw.replace("T", " ").slice(0, 19);
}

function getDeptOrCode(user: AdminUserListItem): { primary: string; secondary?: string } {
  const role = (user.primaryRole ?? "").toUpperCase();
  if (role === "DOCTOR") {
    return {
      primary: user.departmentName || "—",
      secondary: user.licenseNumber || user.specialty || undefined,
    };
  }
  if (role === "DEPARTMENT_MANAGER") {
    return {
      primary: user.departmentName || "—",
      secondary: user.employeeCode || undefined,
    };
  }
  if (role === "CASHIER") {
    return {
      primary: user.employeeCode || "—",
    };
  }
  if (role === "PATIENT") {
    return {
      primary: user.citizenId ? `CCCD: ${user.citizenId}` : "—",
    };
  }
  if (role === "ADMIN") {
    return { primary: "System Admin" };
  }
  return { primary: "—" };
}

export function UsersTable({
  users,
  onViewModal,
  onEditDoctor,
  onDeactivateDoctor,
  onActivateDoctor,
}: UsersTableProps) {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <th className="px-4 py-3.5">Name / ID</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5 hidden md:table-cell">Contact</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Gender / Age</th>
              <th className="px-4 py-3.5 hidden lg:table-cell">Dept / Code</th>
              <th className="px-4 py-3.5 hidden xl:table-cell whitespace-nowrap">Created Day</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right w-28">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((user) => {
              const role = (user.primaryRole ?? "").toUpperCase();
              const roleInfo = getRoleDisplay(role);
              const displayName = user.fullName?.trim() || "(Unnamed)";
              const avatarUrl = resolveAvatar(user.avatar);
              const isActive = user.status === "ACTIVE";
              const detailHref =
                role === "DOCTOR"
                  ? `/admin/doctor-management/${user.userId}`
                  : role === "PATIENT"
                  ? `/admin/patient-management/${user.userId}`
                  : null;
              const deptCode = getDeptOrCode(user);

              const identityContent = (
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar>
                    {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
                    <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                      {getInitials(displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors leading-tight truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5 truncate max-w-[230px]">
                      #{user.userId}
                    </p>
                  </div>
                </div>
              );

              return (
                <tr
                  key={user.userId}
                  className="hover:bg-muted/30 transition-colors group"
                >
                  {/* Name / ID */}
                  <td className="px-4 py-3.5">
                    {detailHref ? (
                      <Link href={detailHref} className="block">
                        {identityContent}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onViewModal(user)}
                        className="block w-full text-left cursor-pointer"
                      >
                        {identityContent}
                      </button>
                    )}
                  </td>

                  {/* Role */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${roleInfo.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${roleInfo.dotClass}`} />
                      {roleInfo.shortLabel}
                    </span>
                  </td>

                  {/* Contact */}
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <p className="text-xs font-medium text-foreground truncate max-w-[220px]">
                      {user.email}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {user.phone || "—"}
                    </p>
                  </td>

                  {/* Gender / Age */}
                  <td className="px-4 py-3.5 text-foreground font-medium text-xs whitespace-nowrap">
                    {formatGenderAge(user.gender, user.dateOfBirth)}
                  </td>

                  {/* Dept / Code */}
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <p className="text-xs font-medium text-foreground leading-tight">
                      {deptCode.primary}
                    </p>
                    {deptCode.secondary && (
                      <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                        {deptCode.secondary}
                      </p>
                    )}
                  </td>

                  {/* Created Day */}
                  <td className="px-4 py-3.5 hidden xl:table-cell text-muted-foreground text-xs font-medium whitespace-nowrap">
                    {formatCreatedAt(user.createdAt)}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <PatientStatusBadge status={user.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      {role === "DOCTOR" && onEditDoctor && (
                        <button
                          type="button"
                          onClick={() => onEditDoctor(user)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary transition-colors cursor-pointer"
                          title="Edit doctor"
                          aria-label={`Edit ${displayName}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {role === "DOCTOR" && isActive && onDeactivateDoctor && (
                        <button
                          type="button"
                          onClick={() => onDeactivateDoctor(user)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Deactivate doctor"
                          aria-label={`Deactivate ${displayName}`}
                        >
                          <UserRoundX className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {role === "DOCTOR" && !isActive && onActivateDoctor && (
                        <button
                          type="button"
                          onClick={() => onActivateDoctor(user)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-emerald-50 hover:text-emerald-600 transition-colors cursor-pointer"
                          title="Activate doctor"
                          aria-label={`Activate ${displayName}`}
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {detailHref ? (
                        <Link
                          href={detailHref}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          aria-label={`View details for ${displayName}`}
                          title="View details"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onViewModal(user)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                          aria-label={`View details for ${displayName}`}
                          title="View details"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
