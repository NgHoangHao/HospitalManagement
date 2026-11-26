"use client";

import React from "react";
import Link from "next/link";
import { AgendaEvent } from "@/features/admin/types";
import { cn } from "@/lib/utils";

interface AgendaProps {
  events?: AgendaEvent[];
}

export function Agenda({ events = [] }: AgendaProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Agenda</h3>
        <Link
          href="/admin/schedule-management"
          className="text-xs text-primary font-medium hover:underline"
        >
          View all
        </Link>
      </div>

      <div className="space-y-3">
        {events.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No upcoming schedule entries.
          </p>
        ) : (
          events.map((event) => (
            <Link
              key={event.id}
              href="/admin/appointments"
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
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide truncate">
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
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
