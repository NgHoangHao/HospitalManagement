"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AgendaEvent } from "@/types";
import { agendaEvents } from "@/src/data/activities";
import { cn } from "@/lib/utils";

export function Agenda() {
  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="pb-2 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Agenda</CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-2 space-y-3">
        {agendaEvents.map((event) => (
          <div
            key={event.id}
            className="flex items-center gap-3 p-3 bg-denim-50/50 border border-denim-100/70 rounded-xl hover:bg-denim-50 transition-colors"
          >
            <div
              className={cn(
                "flex h-11 w-11 flex-col items-center justify-center rounded-xl shrink-0 text-white font-bold shadow-xs",
                event.color || "bg-denim-500"
              )}
            >
              <span className="text-[10px] uppercase font-semibold leading-tight opacity-90">
                {event.day}
              </span>
              <span className="text-sm font-extrabold leading-tight">
                {event.date.split(" ")[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-denim-500 uppercase tracking-wider">
                {event.type}
              </p>
              <p className="text-xs font-bold text-denim-950 truncate leading-snug">
                {event.title}
              </p>
              <p className="text-[11px] text-muted-foreground font-medium mt-0.5">{event.time}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}