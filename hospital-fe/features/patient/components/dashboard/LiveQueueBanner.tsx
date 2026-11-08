"use client";

import React from "react";
import Link from "next/link";
import { QueueTicket } from "../../types";

interface LiveQueueBannerProps {
  queueTicket: QueueTicket | null;
}

export function LiveQueueBanner({ queueTicket }: LiveQueueBannerProps) {
  if (!queueTicket) return null;

  return (
    <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-secondary/80 to-card p-5 shadow-xs relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider">
              {queueTicket.departmentName}
            </span>
            <span className="text-xs text-muted-foreground font-semibold">
              {queueTicket.roomNumber} ({queueTicket.floor})
            </span>
          </div>
          <h3 className="text-lg font-bold text-foreground mt-1">
            Doctor: {queueTicket.doctorName}
          </h3>
          <p className="text-xs text-muted-foreground">
            Now serving ticket:{" "}
            <strong className="text-foreground">
              {queueTicket.currentServing}
            </strong>{" "}
            • Ahead:{" "}
            <strong className="text-primary">
              {queueTicket.patientsAhead} patients
            </strong>{" "}
            (~{queueTicket.estimatedWaitMinutes} mins)
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
          <div className="text-left sm:text-right">
            <span className="text-[11px] text-muted-foreground block">
              Your Ticket
            </span>
            <span className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-mono">
              {queueTicket.ticketNumber}
            </span>
          </div>
          <Link
            href="/patient/queue"
            className="mt-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-colors shadow-xs"
          >
            View Live Queue
          </Link>
        </div>
      </div>
    </div>
  );
}

