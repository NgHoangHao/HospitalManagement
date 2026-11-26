"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { roomService } from "@/features/admin/services/room.service";
import { RoomResponse } from "@/features/admin/types/room";
import { serviceRequestService } from "@/features/medical-record/services/serviceRequest.service";
import {
  SERVICE_REQUEST_STATUS_LABEL,
  SERVICE_REQUEST_STATUS_STYLE,
  ServiceRequest,
} from "@/features/medical-record/types/serviceRequest";

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

/**
 * Services the doctor ordered that could not be placed in a room automatically.
 *
 * A request only ends up here when its department has no usable room (none ACTIVE, or
 * only consultation rooms), so somebody has to pick a room by hand; otherwise the
 * patient would wait forever and the room queue would never show the work.
 */
export default function AdminServiceRequestsPage() {
  const queryClient = useQueryClient();
  const [assigning, setAssigning] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<string, string>>({});

  const {
    data: unassigned = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["service-requests", "unassigned"],
    queryFn: () => serviceRequestService.getUnassigned(),
    refetchInterval: 30_000,
  });

  const { data: rooms = [] } = useQuery({
    queryKey: ["rooms", "assignable"],
    queryFn: () => roomService.getAllRooms(),
  });

  /** Rooms that can host a service, grouped by department for the picker. */
  const roomsByDepartment = useMemo(() => {
    const map = new Map<string, RoomResponse[]>();
    for (const room of rooms ?? []) {
      if (room.status !== "ACTIVE" || room.roomType === "CONSULTATION") continue;
      const key = room.departmentId ?? "no-department";
      const list = map.get(key) ?? [];
      list.push(room);
      map.set(key, list);
    }
    return map;
  }, [rooms]);

  const roomsFor = (request: ServiceRequest): RoomResponse[] =>
    roomsByDepartment.get(request.departmentId ?? "no-department") ?? [];

  const assign = async (request: ServiceRequest) => {
    const roomId = selected[request.recordServiceId];
    if (!roomId) return;
    setAssigning(request.recordServiceId);
    try {
      await serviceRequestService.assignRoom(request.recordServiceId, roomId);
      await queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      setSelected((prev) => {
        const next = { ...prev };
        delete next[request.recordServiceId];
        return next;
      });
      toast.success(`Assigned room for ${request.serviceName}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ||
        (err instanceof Error ? err.message : "Failed to assign room");
      toast.error(msg);
    } finally {
      setAssigning(null);
    }
  };

  return (
    <AdminPageShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Services awaiting a room
          </h1>
          <p className="text-xs text-muted-foreground">
            These services were ordered by a doctor but no room of their department was free.
            Pick a room so the patient joins that room&apos;s list.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => void refetch()}>
          <RefreshCw /> Refresh
        </Button>
      </div>

      {isError && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{(error as Error)?.message}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-48 items-center justify-center gap-2 rounded-2xl border border-border text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading...
        </div>
      ) : unassigned.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-5 py-14 text-center">
          <p className="text-sm font-semibold text-foreground">Nothing waiting</p>
          <p className="text-xs text-muted-foreground">
            Every ordered service already has a room.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {unassigned.map((request) => {
            const options = roomsFor(request);
            return (
              <article
                key={request.recordServiceId}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-foreground">{request.serviceName}</p>
                    <p className="text-xs text-muted-foreground">
                      {request.patientName ?? "Unknown patient"}
                      {request.departmentName ? ` · ${request.departmentName}` : " · no department"}
                      {` · ordered ${formatDateTime(request.createdAt)}`}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${SERVICE_REQUEST_STATUS_STYLE[request.status]}`}
                  >
                    {SERVICE_REQUEST_STATUS_LABEL[request.status]}
                  </span>
                </div>

                {request.clinicalReason && (
                  <p className="mt-2 text-xs text-foreground">
                    <span className="font-semibold">Reason: </span>
                    {request.clinicalReason}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {options.length === 0 ? (
                    <p className="text-xs font-medium text-amber-700">
                      No usable room in this department. Create an active room of type LAB,
                      TREATMENT, SURGERY or OTHER first.
                    </p>
                  ) : (
                    <>
                      <select
                        value={selected[request.recordServiceId] ?? ""}
                        onChange={(event) =>
                          setSelected((prev) => ({
                            ...prev,
                            [request.recordServiceId]: event.target.value,
                          }))
                        }
                        className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Select a room...</option>
                        {options.map((room) => (
                          <option key={room.roomId} value={room.roomId}>
                            {room.roomName}
                            {room.roomNumber ? ` (${room.roomNumber})` : ""} · {room.roomType}
                          </option>
                        ))}
                      </select>
                      <Button
                        size="sm"
                        disabled={
                          assigning === request.recordServiceId ||
                          !selected[request.recordServiceId]
                        }
                        onClick={() => void assign(request)}
                      >
                        {assigning === request.recordServiceId && (
                          <Loader2 className="animate-spin" />
                        )}
                        Assign room
                      </Button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AdminPageShell>
  );
}
