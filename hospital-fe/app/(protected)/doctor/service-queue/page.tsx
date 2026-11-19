"use client";

import { useState } from "react";
import { AlertCircle, Ban, CheckCircle2, Loader2, Pause, Play, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { roomService } from "@/features/admin/services/room.service";
import {
  useCancelService,
  useCompleteService,
  useHoldService,
  useResumeService,
  useRoomWork,
  useStartService,
} from "@/features/medical-record/hooks/useServiceRequests";
import { serviceRequestService } from "@/features/medical-record/services/serviceRequest.service";
import { toast } from "sonner";
import {
  SERVICE_REQUEST_STATUS_LABEL,
  SERVICE_REQUEST_STATUS_STYLE,
  ServiceRequest,
} from "@/features/medical-record/types/serviceRequest";
import { useQueryClient } from "@tanstack/react-query";

function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleTimeString("vi-VN");
}

/**
 * Service room work list.
 *
 * There is no printed queue number: requests are listed in the order the doctor
 * ordered them, so the top of the list is the next patient to call.
 */
export default function ServiceRoomQueuePage() {
  const [roomId, setRoomId] = useState("");
  const queryClient = useQueryClient();

  const { data: rooms = [] } = useQuery({
    queryKey: ["rooms", "for-service"],
    queryFn: () => roomService.getAllRooms(),
  });

  const serviceRooms = (rooms ?? []).filter(
    (room) => room.status === "ACTIVE" && room.roomType !== "CONSULTATION"
  );

  const activeRoomId = roomId || serviceRooms[0]?.roomId || "";
  const { data: work = [], isLoading, isError, error, refetch } = useRoomWork(activeRoomId);

  const startMutation = useStartService();
  const completeMutation = useCompleteService();
  const holdMutation = useHoldService();
  const resumeMutation = useResumeService();
  const cancelMutation = useCancelService();

  const refresh = () => {
    void refetch();
    void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
  };

  const [completingDirectId, setCompletingDirectId] = useState<string | null>(null);

  const complete = async (request: ServiceRequest) => {
    const notes = window.prompt(
      `Ghi chú hoàn thành cho ${request.serviceName} (${request.patientName ?? "bệnh nhân"}):`,
      ""
    );
    if (notes === null) return;
    if (request.status === "QUEUED") {
      setCompletingDirectId(request.recordServiceId);
      try {
        await serviceRequestService.start(request.recordServiceId);
        await serviceRequestService.complete(request.recordServiceId, {
          completionNotes: notes.trim() || undefined,
        });
        toast.success(`Đã đánh dấu hoàn thành: ${request.serviceName}`);
        refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không thể hoàn thành dịch vụ");
      } finally {
        setCompletingDirectId(null);
      }
      return;
    }
    completeMutation.mutate({
      requestId: request.recordServiceId,
      payload: { completionNotes: notes.trim() || undefined },
    });
  };

  const hold = (request: ServiceRequest) => {
    const reason = window.prompt("Reason for putting this service on hold?", "");
    if (!reason || !reason.trim()) return;
    holdMutation.mutate({ requestId: request.recordServiceId, reason: reason.trim() });
  };

  const cancel = (request: ServiceRequest) => {
    const reason = window.prompt("Reason for cancelling this service?", "");
    if (!reason || !reason.trim()) return;
    cancelMutation.mutate({ requestId: request.recordServiceId, reason: reason.trim() });
  };

  const busy =
    Boolean(completingDirectId) ||
    startMutation.isPending ||
    completeMutation.isPending ||
    holdMutation.isPending ||
    resumeMutation.isPending ||
    cancelMutation.isPending;

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Service room queue</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Requests are listed in the order the doctor ordered them. There is no printed number:
            call the next patient from the top.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={activeRoomId}
            onChange={(event) => setRoomId(event.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/20"
          >
            {serviceRooms.length === 0 && <option value="">No service room</option>}
            {serviceRooms.map((room) => (
              <option key={room.roomId} value={room.roomId}>
                {room.roomName}
                {room.roomNumber ? ` (${room.roomNumber})` : ""}
              </option>
            ))}
          </select>
          <Button size="sm" variant="outline" onClick={refresh}>
            <RefreshCw /> Refresh
          </Button>
        </div>
      </div>

      {isError && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{(error as Error)?.message}</span>
        </div>
      )}

      {!activeRoomId ? (
        <div className="rounded-2xl border border-dashed border-border px-5 py-14 text-center">
          <p className="text-sm font-semibold text-foreground">No service room available</p>
          <p className="text-xs text-muted-foreground">
            An administrator has to create a room with type LAB, TREATMENT, SURGERY or OTHER.
          </p>
        </div>
      ) : isLoading ? (
        <div className="flex h-56 items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading the work list...
        </div>
      ) : work.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-5 py-14 text-center">
          <p className="text-sm font-semibold text-foreground">Nothing to do</p>
          <p className="text-xs text-muted-foreground">
            New services ordered by doctors will appear here automatically.
          </p>
        </div>
      ) : (
        <ol className="space-y-2">
          {work.map((request, index) => (
            <li
              key={request.recordServiceId}
              className="rounded-2xl border border-border bg-card p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {request.patientName ?? "Unknown patient"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {request.serviceName}
                      {request.departmentName ? ` · ${request.departmentName}` : ""}
                      {` · ordered ${formatTime(request.createdAt)}`}
                      {request.waitingMinutes != null ? ` · waiting ${request.waitingMinutes} min` : ""}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                    SERVICE_REQUEST_STATUS_STYLE[request.status]
                  )}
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
              {request.instructions && (
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Instructions: </span>
                  {request.instructions}
                </p>
              )}
              {request.status === "ON_HOLD" && request.holdReason && (
                <p className="mt-1 text-xs text-orange-700">On hold: {request.holdReason}</p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {request.status === "QUEUED" && (
                  <>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => startMutation.mutate(request.recordServiceId)}
                    >
                      <Play /> Call in
                    </Button>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => void complete(request)}
                      className="bg-emerald-600 text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 /> Complete
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => hold(request)}>
                      <Pause /> Hold
                    </Button>
                    <Button size="sm" variant="ghost" disabled={busy} onClick={() => cancel(request)}>
                      <Ban /> Cancel
                    </Button>
                  </>
                )}

                {request.status === "IN_PROGRESS" && (
                  <>
                    <Button size="sm" disabled={busy} onClick={() => complete(request)}>
                      <CheckCircle2 /> Complete
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => hold(request)}>
                      <Pause /> Hold
                    </Button>
                  </>
                )}

                {request.status === "ON_HOLD" && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => resumeMutation.mutate(request.recordServiceId)}
                    >
                      <RefreshCw /> Back to queue
                    </Button>
                    <Button size="sm" disabled={busy} onClick={() => complete(request)}>
                      <CheckCircle2 /> Complete
                    </Button>
                    <Button size="sm" variant="ghost" disabled={busy} onClick={() => cancel(request)}>
                      <Ban /> Cancel
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      <p className="text-[11px] text-muted-foreground">
        Note: cancelling removes the service from billing. A completed service is billed on the
        visit invoice when the doctor signs the record.
      </p>
    </div>
  );
}
