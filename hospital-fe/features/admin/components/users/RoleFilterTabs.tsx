"use client";

import React from "react";
import { ALL_USER_ROLES, getRoleDisplay } from "@/features/admin/services/user.service";
import { AdminUserSummary } from "@/features/admin/types/user";

interface RoleFilterTabsProps {
  selectedRole: string;
  onSelectRole: (role: string) => void;
  summary: AdminUserSummary | null;
}

export function RoleFilterTabs({
  selectedRole,
  onSelectRole,
  summary,
}: RoleFilterTabsProps) {
  const tabs = [
    { key: "ALL", label: "All", count: summary?.total },
    ...ALL_USER_ROLES.map((role) => ({
      key: role,
      label: getRoleDisplay(role).label,
      count: summary?.byRole?.[role] ?? (summary ? 0 : undefined),
    })),
  ];

  return (
    <div className="w-full overflow-x-auto no-scrollbar scroll-smooth py-1">
      <div
        className="flex items-center gap-2 min-w-max border-b border-border/50 pb-2"
        role="tablist"
        aria-label="Filter users by role"
      >
        {tabs.map((tab) => {
          const isActive = selectedRole.toUpperCase() === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectRole(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground border border-border/60"
              }`}
              aria-selected={isActive}
              role="tab"
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    isActive
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
