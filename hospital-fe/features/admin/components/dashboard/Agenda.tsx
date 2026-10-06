"use client";

import React from "react";
import { agendaEvents } from "@/features/admin/data/activities";
import { cn } from "@/lib/utils";

export function Agenda() {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Agenda</h3>
        <button className="text-xs text-primary font-medium hover:underline">
          View all
        </button>
      </div>

      <div className="space-y-3">
        {agendaEvents.map((event) => (
          <div
            key={event.id}
            className="flex items-start gap-3 group cursor-pointer"
          >
            {/* Date badge */}
            <div className="flex flex-col items-center justify-center h-12 w-12 rounded-xl bg-muted/60 flex-shrink-0">
              <span className="text-[10px] font-medium text-muted-foreground uppercase leading-none">
                {event.day}
              </span>
              <span className="text-lg font-bold text-foreground leading-tight">
                {event.date}
              </span>
            </div>

            {/* Event info */}
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center gap-2 mb-0.5">
                <span
                  className={cn(
                    "inline-block h-1.5 w-1.5 rounded-full flex-shrink-0",
                    event.color
                  )}
                />
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                  {event.type}
                </span>
              </div>
              <p className="text-sm font-medium text-foreground leading-snug truncate group-hover:text-primary transition-colors">
                {event.title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {event.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
