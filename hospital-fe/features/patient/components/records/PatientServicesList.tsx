"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMyServiceRequests } from "@/features/medical-record/hooks/useServiceRequests";
import {
  SERVICE_REQUEST_STATUS_LABEL,
  SERVICE_REQUEST_STATUS_STYLE,
} from "@/features/medical-record/types/serviceRequest";

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

/**
 * Read-only list of the services the doctor ordered for one visit.
 *
 * The patient cannot accept or decline them: the doctor's order is part of the
 * treatment. This only shows where to go and how far along the service is.
 */
export function PatientServicesList({ recordId }: { recordId: string }) {
  const { data: services = [], isLoading, isError } = useMyServiceRequests(recordId);

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 text-xs text-slate-400">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading services...
      </p>
    );
  }

  if (isError) {
    return <p className="text-xs text-rose-600">Could not load the ordered services.</p>;
  }

  if (services.length === 0) {
    return <p className="text-xs text-slate-400">No service was ordered for this visit.</p>;
  }

  return (
    <div className="space-y-2">
      {services.map((service) => (
        <article key={service.recordServiceId} className="rounded-2xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-800">{service.serviceName}</p>
              <p className="text-[11px] text-slate-500">
                {service.roomName
                  ? `${service.roomName}${service.roomNumber ? ` (${service.roomNumber})` : ""}`
                  : "Waiting for a room"}
                {service.departmentName ? ` · ${service.departmentName}` : ""}
              </p>
            </div>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                SERVICE_REQUEST_STATUS_STYLE[service.status]
              )}
            >
              {SERVICE_REQUEST_STATUS_LABEL[service.status]}
            </span>
          </div>

          {service.instructions && (
            <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
              <span className="font-semibold">Before the service: </span>
              {service.instructions}
            </p>
          )}

          {service.status === "QUEUED" && service.waitingMinutes != null && (
            <p className="mt-1 text-[11px] text-sky-700">
              Waiting for about {service.waitingMinutes} minutes. Please stay near the room.
            </p>
          )}

          {service.status === "IN_PROGRESS" && (
            <p className="mt-1 text-[11px] font-semibold text-indigo-700">
              In progress since {formatDateTime(service.startedAt)}.
            </p>
          )}

          {service.status === "ON_HOLD" && (
            <p className="mt-1 text-[11px] text-orange-700">
              Temporarily on hold{service.holdReason ? `: ${service.holdReason}` : ""}.
            </p>
          )}

          {service.status === "COMPLETED" && (
            <div className="mt-1 space-y-0.5">
              <p className="text-[11px] font-semibold text-emerald-700">
                Completed on {formatDateTime(service.completedAt)}
              </p>
              {service.completionNotes && (
                <p className="text-[11px] text-slate-600">{service.completionNotes}</p>
              )}
            </div>
          )}

          {service.status === "CANCELLED" && (
            <p className="mt-1 text-[11px] text-rose-600">
              Cancelled{service.cancelReason ? `: ${service.cancelReason}` : ""}.
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
