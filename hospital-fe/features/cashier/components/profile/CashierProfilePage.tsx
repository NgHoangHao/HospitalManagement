"use client";

import React from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  BadgeCheck,
  IdCard,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { resolveAvatar } from "@/lib/avatar";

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
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground break-words">
          {value}
        </p>
      </div>
    </div>
  );
}

function formatDate(value?: string | null): string {
  if (!value) return "(Not updated)";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}/${date.getFullYear()}`;
}

function formatGender(value?: string | null): string {
  if (!value) return "(Not updated)";
  const upper = value.toUpperCase();
  if (upper === "MALE") return "Male";
  if (upper === "FEMALE") return "Female";
  if (upper === "OTHER") return "Other";
  return value;
}

export function CashierProfilePage() {
  const { data: currentUser, isLoading } = useCurrentUser();
  const user = currentUser?.data;

  const fullName = user?.fullName?.trim() || "(Not updated)";
  const avatar = resolveAvatar(user?.avatar);
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <CashierPageShell contentClassName="max-w-[1200px]">
      <div>
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1 list-none p-0 m-0">
            <li>
              <Link href="/cashier" className="hover:text-foreground transition-colors">
                Dashboard
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-primary" aria-current="page">
              Profile
            </li>
          </ol>
        </nav>

        <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
          <IdCard className="h-6 w-6 text-primary" aria-hidden="true" />
          <span>My Profile</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Identity card */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs text-center space-y-3">
            <Avatar className="mx-auto h-24 w-24 border-2 border-primary/20">
              {avatar ? <AvatarImage src={avatar} alt={fullName} /> : null}
              <AvatarFallback className="bg-secondary text-primary text-2xl font-extrabold">
                {isLoading ? "" : initials || "CS"}
              </AvatarFallback>
            </Avatar>

            <div>
              <h2 className="text-lg font-bold text-foreground">
                {isLoading ? "Loading..." : fullName}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {user?.email ?? ""}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{user?.roles?.join(", ") || "CASHIER"}</span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Account information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
              <InfoRow
                icon={Mail}
                label="Email"
                value={user?.email ?? "(Not updated)"}
              />
              <InfoRow
                icon={Phone}
                label="Phone number"
                value={user?.phone ?? "(Not updated)"}
              />
              <InfoRow
                icon={Calendar}
                label="Date of birth"
                value={formatDate(user?.dateOfBirth)}
              />
              <InfoRow
                icon={IdCard}
                label="Gender"
                value={formatGender(user?.gender)}
              />
              <InfoRow
                icon={MapPin}
                label="Address"
                value={user?.address ?? "(Not updated)"}
              />
              <InfoRow
                icon={UserCheck}
                label="Role"
                value={user?.roles?.join(", ") || "CASHIER"}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <p className="text-xs text-muted-foreground">
              Information is synced from your staff profile. To make changes,
              please contact a system administrator.
            </p>
          </div>
        </div>
      </div>
    </CashierPageShell>
  );
}
