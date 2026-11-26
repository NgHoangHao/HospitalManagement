"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, CheckCircle2, Loader2, Play, Plus, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { serviceService } from "@/features/admin/services/service.service";
import { HospitalService } from "@/features/admin/types/service";
import { useQuery } from "@tanstack/react-query";
import {
  useCancelService,
  useConfirmCompleteService,
  useOrderService,
  useServiceRequests,
} from "../hooks/useServiceRequests";
import {
  isServicePending,
  SERVICE_REQUEST_STATUS_LABEL,
  SERVICE_REQUEST_STATUS_STYLE,
  ServiceRequest,
  ServiceRequestStatus,
} from "../types/serviceRequest";

const EMPTY_REQUESTS: ServiceRequest[] = [];

interface OrderedServicesPanelProps {
  recordId: string;
  recordStatus: "DRAFT" | "CONFIRMED" | "CANCELLED";
  readOnly?: boolean;
  onRequestsChange?: (requests: ServiceRequest[]) => void;
}

function formatMoney(value: number | null | undefined): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

function StatusPill({ status }: { status: ServiceRequestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        SERVICE_REQUEST_STATUS_STYLE[status]
      )}
    >
      {SERVICE_REQUEST_STATUS_LABEL[status]}
    </span>
  );
}

/**
 * Services the doctor ordered during the visit.
 *
 * There is no patient accept/decline step: the order goes straight to the room queue
 * and staff work it in the order shown here (oldest order first).
 */
export function OrderedServicesPanel({
  recordId,
  recordStatus,
  readOnly = false,
  onRequestsChange,
}: OrderedServicesPanelProps) {
  const { data, isLoading } = useServiceRequests(recordId);
  const requests = data ?? EMPTY_REQUESTS;
  const orderMutation = useOrderService(recordId);
  const confirmCompleteMutation = useConfirmCompleteService(recordId);
  const cancelMutation = useCancelService(recordId);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<HospitalService | null>(null);
  const [reason, setReason] = useState("");
  const [instructions, setInstructions] = useState("");

  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [completionNotes, setCompletionNotes] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    onRequestsChange?.(requests);
  }, [requests, onRequestsChange]);

  const { data: catalog = [] } = useQuery({
    queryKey: ["services", "catalog"],
    queryFn: () => serviceService.getAllServices(),
    enabled: pickerOpen,
  });

  const filteredCatalog = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (catalog ?? [])
      .filter((service) => service.isActive)
      .filter((service) =>
        term.length === 0
          ? true
          : service.serviceName.toLowerCase().includes(term) ||
            (service.description ?? "").toLowerCase().includes(term)
      )
      .slice(0, 40);
  }, [catalog, search]);

  const canOrder = !readOnly && recordStatus === "DRAFT";

  const resetForm = () => {
    setSelected(null);
    setReason("");
    setInstructions("");
    setSearch("");
    setPickerOpen(false);
  };

  const submit = () => {
    if (!selected) return;
    orderMutation.mutate(
      {
        serviceId: selected.serviceId,
        clinicalReason: reason.trim() || undefined,
        instructions: instructions.trim() || undefined,
      },
      { onSuccess: resetForm }
    );
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">Services ordered ({requests.length})</h3>
        {canOrder && (
          <Button size="sm" variant="outline" onClick={() => setPickerOpen((open) => !open)}>
            <Plus /> Order service
          </Button>
        )}
      </div>

      {canOrder && pickerOpen && (
        <div className="mb-4 space-y-3 rounded-xl border border-border bg-muted/30 p-4">
          {!selected ? (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search the service catalog..."
                  className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="max-h-56 space-y-1.5 overflow-y-auto">
                {filteredCatalog.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    No active service matches this search.
                  </p>
                ) : (
                  filteredCatalog.map((service) => (
                    <button
                      key={service.serviceId}
                      type="button"
                      onClick={() => setSelected(service)}
                      className="flex w-full items-start justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left hover:border-primary/40 hover:bg-primary/5"
                    >
                      <span>
                        <span className="block text-xs font-semibold text-foreground">
                          {service.serviceName}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {service.departmentName ?? "No department"}
                          {service.description ? ` · ${service.description}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-foreground">
                        {formatMoney(Number(service.price ?? 0))}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
                <p className="text-xs font-semibold text-foreground">{selected.serviceName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {selected.departmentName ?? "No department"} ·{" "}
                  {formatMoney(Number(selected.price ?? 0))}
                </p>
              </div>
              <label className="block text-xs font-semibold text-foreground">
                Clinical reason
                <input
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  maxLength={1000}
                  placeholder="Why this service is needed"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="block text-xs font-semibold text-foreground">
                Instructions / preparation
                <input
                  value={instructions}
                  onChange={(event) => setInstructions(event.target.value)}
                  maxLength={1000}
                  placeholder="e.g. fast for 4 hours"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <div className="flex items-center justify-between gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>
                  Back to catalog
                </Button>
                <Button size="sm" onClick={submit} disabled={orderMutation.isPending}>
                  {orderMutation.isPending && <Loader2 className="animate-spin" />}
                  Order this service
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {isLoading ? (
        <p className="py-6 text-center text-xs text-muted-foreground">Loading services...</p>
      ) : requests.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">
          No service ordered for this visit yet.
        </p>
      ) : (
        <ol className="space-y-2">
          {requests.map((request, index) => (
            <li
              key={request.recordServiceId}
              className="rounded-xl border border-border bg-background p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      {request.serviceName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {request.roomName
                        ? `${request.roomName}${request.roomNumber ? ` (${request.roomNumber})` : ""}`
                        : "Waiting for a room"}
                      {request.waitingMinutes != null && request.status === "QUEUED"
                        ? ` · waiting ${request.waitingMinutes} min`
                        : ""}
                      {` · ${formatMoney(request.lineTotal)}`}
                    </p>
                  </div>
                </div>
                <StatusPill status={request.status} />
              </div>

              {request.clinicalReason && (
                <p className="mt-2 text-[11px] text-foreground">
                  <span className="font-semibold">Reason: </span>
                  {request.clinicalReason}
                </p>
              )}
              {request.instructions && (
                <p className="text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">Instructions: </span>
                  {request.instructions}
                </p>
              )}

              {request.status === "COMPLETED" && (
                <div className="mt-2 space-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Performed by {request.performedByName ?? "staff"} ·{" "}
                    {formatTime(request.completedAt)}
                  </p>
                  {request.completionNotes && (
                    <p className="text-[11px] text-emerald-900">{request.completionNotes}</p>
                  )}
                  {request.testResultId && (
                    <p className="text-[10px] text-emerald-700">
                      Result linked to the medical record (see test results below).
                    </p>
                  )}
                </div>
              )}

              {request.status === "IN_PROGRESS" && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-indigo-700">
                  <Play className="h-3.5 w-3.5" />
                  In progress since {formatTime(request.startedAt)}
                </p>
              )}

              {request.status === "ON_HOLD" && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-orange-700">
                  <RotateCcw className="h-3.5 w-3.5" />
                  On hold{request.holdReason ? `: ${request.holdReason}` : ""}
                </p>
              )}

              {request.status === "CANCELLED" && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-rose-700">
                  <Ban className="h-3.5 w-3.5" />
                  Cancelled{request.cancelReason ? `: ${request.cancelReason}` : ""} — not billed
                </p>
              )}

              {!readOnly && recordStatus !== "CANCELLED" && isServicePending(request.status) && (
                <div className="mt-3 space-y-2 border-t border-border/70 pt-2.5">
                  {confirmingId === request.recordServiceId ? (
                    <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5">
                      <label className="block text-[11px] font-semibold text-emerald-900">
                        Completion / result notes (optional)
                        <input
                          value={completionNotes}
                          onChange={(e) => setCompletionNotes(e.target.value)}
                          maxLength={2000}
                          placeholder="e.g. Patient completed service, normal findings..."
                          className="mt-1 w-full rounded-lg border border-emerald-300 bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          disabled={confirmCompleteMutation.isPending}
                          className="bg-emerald-600 text-white hover:bg-emerald-500"
                          onClick={() =>
                            confirmCompleteMutation.mutate(
                              {
                                requestId: request.recordServiceId,
                                payload: {
                                  completionNotes: completionNotes.trim() || undefined,
                                },
                              },
                              {
                                onSuccess: () => {
                                  setConfirmingId(null);
                                  setCompletionNotes("");
                                },
                              }
                            )
                          }
                        >
                          {confirmCompleteMutation.isPending ? (
                            <Loader2 className="animate-spin" />
                          ) : (
                            <CheckCircle2 />
                          )}
                          Confirm done
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={confirmCompleteMutation.isPending}
                          onClick={() => {
                            setConfirmingId(null);
                            setCompletionNotes("");
                          }}
                        >
                          Close
                        </Button>
                      </div>
                    </div>
                  ) : cancellingId === request.recordServiceId ? (
                    <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50/60 p-2.5">
                      <label className="block text-[11px] font-semibold text-rose-900">
                        Cancellation reason
                        <input
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          maxLength={500}
                          placeholder="Reason for cancelling this service"
                          className="mt-1 w-full rounded-lg border border-rose-300 bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-rose-500/20"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={cancelMutation.isPending || !cancelReason.trim()}
                          onClick={() =>
                            cancelMutation.mutate(
                              {
                                requestId: request.recordServiceId,
                                reason: cancelReason.trim(),
                              },
                              {
                                onSuccess: () => {
                                  setCancellingId(null);
                                  setCancelReason("");
                                },
                              }
                            )
                          }
                        >
                          {cancelMutation.isPending ? <Loader2 className="animate-spin" /> : <Ban />}
                          Confirm cancel
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={cancelMutation.isPending}
                          onClick={() => {
                            setCancellingId(null);
                            setCancelReason("");
                          }}
                        >
                          Close
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-500"
                        onClick={() => {
                          setConfirmingId(request.recordServiceId);
                          setCompletionNotes("");
                          setCancellingId(null);
                        }}
                      >
                        <CheckCircle2 /> Confirm completed
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCancellingId(request.recordServiceId);
                          setCancelReason("Cancelled by doctor");
                          setConfirmingId(null);
                        }}
                      >
                        <Ban /> Cancel service
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      {requests.some((request) => isServicePending(request.status)) &&
        recordStatus === "DRAFT" && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            Please confirm completed (or cancel) all ordered services above once the patient
            finishes them before signing &amp; completing the visit.
          </p>
        )}
    </section>
  );
}
