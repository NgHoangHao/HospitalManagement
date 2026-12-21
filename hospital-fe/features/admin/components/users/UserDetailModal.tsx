"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Calendar,
  Copy,
  Hash,
  Mail,
  MapPin,
  Phone,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AdminUserListItem } from "@/features/admin/types/user";
import { getRoleDisplay } from "@/features/admin/services/user.service";
import { resolveAvatar } from "@/lib/avatar";

interface UserDetailModalProps {
  user: AdminUserListItem | null;
  onClose: () => void;
}

export function UserDetailModal({ user, onClose }: UserDetailModalProps) {
  if (!user) return null;

  const roleInfo = getRoleDisplay(user.primaryRole);
  const displayName = user.fullName?.trim() || "(Unnamed)";
  const avatar = resolveAvatar(user.avatar);
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "US";
  const isActive = user.status === "ACTIVE";

  const copyId = () => {
    navigator.clipboard.writeText(user.userId);
    toast.success("Copied User ID");
  };

  const fields = [
    { label: "Email", value: user.email || "—", icon: Mail },
    { label: "Phone", value: user.phone || "Not updated", icon: Phone },
    { label: "Gender", value: user.gender || "Not updated", icon: UserIcon },
    { label: "Date of Birth", value: user.dateOfBirth || "Not updated", icon: Calendar },
    ...(user.departmentName
      ? [{ label: "Department", value: user.departmentName, icon: Building2 }]
      : []),
    ...(user.employeeCode
      ? [{ label: "Employee Code", value: user.employeeCode, icon: Hash }]
      : []),
    ...(user.address
      ? [{ label: "Address", value: user.address, icon: MapPin }]
      : []),
  ];

  return (
    <Dialog open={!!user} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pt-5 pb-6 space-y-5">
          <DialogHeader>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar className="h-14 w-14 border-2 border-primary/20 shrink-0">
                  {avatar ? <AvatarImage src={avatar} alt={displayName} /> : null}
                  <AvatarFallback className="bg-secondary text-primary font-bold text-base">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-extrabold text-foreground truncate">
                    {displayName}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground flex items-center gap-2 mt-1 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleInfo.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${roleInfo.dotClass}`} />
                      {roleInfo.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isActive ? "bg-status-available" : "bg-status-unavailable"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? "bg-[#00BBA7]" : "bg-[#E05252]"
                        }`}
                      />
                      {user.status}
                    </span>
                  </DialogDescription>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {fields.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-start gap-2.5 rounded-2xl border border-border/60 bg-muted/40 p-3"
              >
                <Icon className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide font-semibold text-muted-foreground">
                    {label}
                  </p>
                  <p className="text-xs font-semibold text-foreground break-words">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyId}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              <Copy className="h-3.5 w-3.5 mr-1.5" />
              Copy User ID
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onClose}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
