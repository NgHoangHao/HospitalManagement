"use client";

import React from "react";
import Link from "next/link";
import { dashboardQuickActions } from "../../data/dashboard";

export function QuickActionsGrid() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">
          Quick Services & Portals
        </h2>
        <span className="text-xs text-muted-foreground">Available 24/7</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {dashboardQuickActions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.href}
              href={act.href}
              className="p-3.5 rounded-xl border border-border bg-card hover:bg-muted/40 hover:border-primary/50 transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Icon className="w-4 h-4" />
                </div>
                {act.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500 text-white animate-pulse">
                    {act.badge}
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-bold text-foreground text-xs group-hover:text-primary transition-colors">
                  {act.label}
                </h4>
                <p className="text-[10px] text-muted-foreground truncate">
                  {act.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

