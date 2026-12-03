"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  ExternalLink,
  RefreshCw,
  Send,
  Stethoscope,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useScheduleGenerationDetail } from "@/features/department-manager/hooks/useScheduleGenerations";
import { ScheduleGenerationItem } from "@/features/department-manager/types/schedule-generation";
import {
  computeCoveragePercent,
  formatMinutesAsHours,
  formatPeriodLabel,
  formatTimestamp,
  formatViolationType,
  getGenerationStatusMeta,
} from "./status-meta";

interface GenerationDetailSheetProps {
  generationId: string | null;
  onOpenChange: (open: boolean) => void;
  onRequestPublish: (generation: ScheduleGenerationItem) => void;
  onRequestCancel: (generation: ScheduleGenerationItem) => void;
  isMutating: boolean;
}

function formatShiftTime(value: string | null): string {
  if (!value) return "";
  return value.slice(0, 5);
}

export function GenerationDetailSheet({
  generationId,
  onOpenChange,
  onRequestPublish,
  onRequestCancel,
  isMutating,
}: GenerationDetailSheetProps) {
  const open = Boolean(generationId);
  const { data, isLoading, isError, refetch, isFetching } =
    useScheduleGenerationDetail(generationId);

  const generation = data?.generation ?? null;
  const summaries = useMemo(() => data?.summaries ?? [], [data]);
  const violations = useMemo(() => data?.violations ?? [], [data]);
  const assignments = useMemo(() => data?.assignments ?? [], [data]);

  const statusMeta = generation
    ? getGenerationStatusMeta(generation.status)
    : null;
  const StatusIcon = statusMeta?.icon ?? Clock;

  const coveragePct = generation
    ? computeCoveragePercent(
        generation.assignedMinutes,
        generation.targetMinutes
      )
    : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="data-[side=right]:w-full data-[side=right]:sm:w-[680px] data-[side=right]:sm:max-w-2xl p-0 flex flex-col"
      >
        <SheetHeader className="border-b border-border px-5 py-4 space-y-2">
          <div className="flex items-start justify-between gap-3 pr-8">
            <div className="space-y-1">
              <SheetTitle className="text-lg font-extrabold text-foreground flex items-center gap-2 flex-wrap">
                <span>
                  {generation
                    ? formatPeriodLabel(generation.year, generation.month)
                    : "Schedule Generation Details"}
                </span>
                {statusMeta && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClassName}`}
                  >
                    <StatusIcon
                      className={`h-3.5 w-3.5 ${
                        statusMeta.spin
                          ? "animate-spin motion-reduce:animate-none"
                          : ""
                      }`}
                      aria-hidden="true"
                    />
                    {statusMeta.label}
                  </span>
                )}
              </SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {generation?.departmentName && (
                  <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                    <Building2
                      className="h-3.5 w-3.5 text-primary"
                      aria-hidden="true"
                    />
                    {generation.departmentName}
                  </span>
                )}
                {generation?.completedAt && (
                  <span>Completed {formatTimestamp(generation.completedAt)}</span>
                )}
              </SheetDescription>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching || isLoading}
              className="cursor-pointer shrink-0 gap-1.5"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  isFetching ? "animate-spin motion-reduce:animate-none" : ""
                }`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {isLoading ? (
            <div className="space-y-3" aria-busy="true">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 rounded-xl bg-muted animate-pulse motion-reduce:animate-none"
                  />
                ))}
              </div>
              <div className="h-64 rounded-xl bg-muted animate-pulse motion-reduce:animate-none" />
            </div>
          ) : isError || !generation ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
              <AlertCircle
                className="h-8 w-8 text-rose-600 mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-foreground">
                Unable to load schedule generation details
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => refetch()}
                className="cursor-pointer gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </Button>
            </div>
          ) : (
            <>
              {/* Failed banner */}
              {generation.status === "FAILED" && generation.errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 flex items-start gap-2.5"
                >
                  <AlertCircle
                    className="h-4 w-4 text-rose-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="font-bold">Generation Failed</p>
                    <p className="leading-relaxed break-words">
                      {generation.errorMessage}
                    </p>
                  </div>
                </div>
              )}

              {/* Metrics strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-border bg-card p-3">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Doctors Scheduled
                  </p>
                  <p className="text-lg font-extrabold text-foreground mt-0.5">
                    {generation.totalDoctors}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Assigned / Target
                  </p>
                  <p className="text-lg font-extrabold text-foreground mt-0.5">
                    {formatMinutesAsHours(generation.assignedMinutes)}{" "}
                    <span className="text-xs font-medium text-muted-foreground">
                      / {formatMinutesAsHours(generation.targetMinutes)}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Coverage Rate
                  </p>
                  <p className="text-lg font-extrabold text-primary mt-0.5">
                    {coveragePct}%
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Shortage Hours
                  </p>
                  <p
                    className={`text-lg font-extrabold mt-0.5 ${
                      generation.shortageMinutes > 0
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {formatMinutesAsHours(generation.shortageMinutes)}
                  </p>
                </div>
              </div>

              {/* Detail tabs */}
              <Tabs defaultValue="workloads" className="w-full space-y-3">
                <TabsList className="w-full grid grid-cols-3 h-9">
                  <TabsTrigger value="workloads" className="cursor-pointer text-xs">
                    Doctor Workloads ({summaries.length})
                  </TabsTrigger>
                  <TabsTrigger value="violations" className="cursor-pointer text-xs">
                    Alerts ({violations.length})
                  </TabsTrigger>
                  <TabsTrigger value="shifts" className="cursor-pointer text-xs">
                    Shifts ({assignments.length})
                  </TabsTrigger>
                </TabsList>

                {/* Tab 1: Per-doctor summaries */}
                <TabsContent value="workloads" className="mt-0">
                  {summaries.length === 0 ? (
                    <div className="rounded-xl border border-border bg-muted/30 p-6 text-center text-xs text-muted-foreground">
                      No per-doctor workload summaries recorded for this run.
                    </div>
                  ) : (
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <Table>
                        <TableHeader className="bg-muted/50">
                          <TableRow>
                            <TableHead className="text-xs font-semibold">
                              Doctor
                            </TableHead>
                            <TableHead className="text-xs font-semibold">
                              Assigned / Target
                            </TableHead>
                            <TableHead className="text-xs font-semibold">
                              Room / Duty
                            </TableHead>
                            <TableHead className="text-xs font-semibold text-right">
                              Status
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {summaries.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="py-2.5">
                                <div className="font-semibold text-xs text-foreground">
                                  {item.doctorName}
                                </div>
                                {item.specialty && (
                                  <div className="text-[11px] text-muted-foreground">
                                    {item.specialty}
                                  </div>
                                )}
                              </TableCell>
                              <TableCell className="py-2.5 text-xs">
                                <span className="font-semibold text-foreground">
                                  {formatMinutesAsHours(item.assignedMinutes)}
                                </span>{" "}
                                <span className="text-muted-foreground">
                                  / {formatMinutesAsHours(item.targetMinutes)}
                                </span>
                              </TableCell>
                              <TableCell className="py-2.5 text-xs text-muted-foreground">
                                {formatMinutesAsHours(item.roomAssignedMinutes)}{" "}
                                room •{" "}
                                {formatMinutesAsHours(item.hospitalDutyMinutes)}{" "}
                                duty
                              </TableCell>
                              <TableCell className="py-2.5 text-right">
                                {item.targetFulfilled ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                    <CheckCircle2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Fulfilled
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                    <AlertTriangle
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    -{formatMinutesAsHours(item.shortageMinutes)}
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>

                {/* Tab 2: Violations */}
                <TabsContent value="violations" className="mt-0">
                  {violations.length === 0 ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-1.5">
                      <CheckCircle2
                        className="h-7 w-7 text-emerald-700 mx-auto"
                        aria-hidden="true"
                      />
                      <p className="text-xs font-bold text-emerald-900">
                        All target hours satisfied
                      </p>
                      <p className="text-[11px] text-emerald-800/90">
                        Every active doctor in this run met their monthly target
                        with zero constraint violations.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {violations.map((v) => (
                        <div
                          key={v.id}
                          className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle
                              className="h-4 w-4 text-amber-700 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <div className="space-y-0.5">
                              <p className="font-bold text-amber-950">
                                {v.doctorName ?? "Department Alert"} —{" "}
                                {formatViolationType(v.type)}
                              </p>
                              <p className="text-amber-900/90">{v.message}</p>
                              {v.workDate && (
                                <p className="text-[11px] text-amber-800/80">
                                  Date: {v.workDate}
                                </p>
                              )}
                            </div>
                          </div>
                          {v.minutes > 0 && (
                            <span className="shrink-0 rounded-md bg-amber-100 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                              -{formatMinutesAsHours(v.minutes)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* Tab 3: Generated Shifts Preview */}
                <TabsContent value="shifts" className="mt-0">
                  {assignments.length === 0 ? (
                    <div className="rounded-xl border border-border bg-muted/30 p-6 text-center text-xs text-muted-foreground">
                      {generation.status === "CANCELLED"
                        ? "Shifts were removed when this generation was cancelled."
                        : "No shifts available for this generation run."}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {assignments.map((shift, index) => (
                        <div
                          key={`${shift.workDate}-${shift.shiftId}-${
                            shift.roomId ?? "duty"
                          }-${index}`}
                          className="rounded-xl border border-border bg-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-foreground">
                                <CalendarDays
                                  className="h-3.5 w-3.5 text-primary"
                                  aria-hidden="true"
                                />
                                {shift.workDate}
                              </span>
                              <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                                {shift.shiftName} (
                                {formatShiftTime(shift.startTime)}–
                                {formatShiftTime(shift.endTime)})
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <DoorOpen
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {shift.roomName ?? "Hospital Duty (Unassigned Room)"}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {shift.doctors.map((doc) => (
                              <span
                                key={doc.scheduleAssignmentId}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground"
                              >
                                <Stethoscope
                                  className="h-3 w-3 text-primary"
                                  aria-hidden="true"
                                />
                                {doc.doctorName}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>

        {generation && (
          <SheetFooter className="border-t border-border bg-muted/30 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-[11px] text-muted-foreground">
              {generation.status === "GENERATED"
                ? "Draft shifts are hidden from the weekly schedule until published."
                : generation.status === "PUBLISHED"
                ? "Published shifts are live on the weekly duty schedule."
                : `Started ${formatTimestamp(generation.startedAt)}`}
            </div>

            <div className="flex items-center justify-end gap-2 flex-wrap">
              {generation.status === "PUBLISHED" && (
                <Link
                  href="/department-manager/schedule"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  <CalendarCheck2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Open Weekly Schedule</span>
                  <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                </Link>
              )}

              {(generation.status === "GENERATED" ||
                generation.status === "PUBLISHED") && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => onRequestCancel(generation)}
                  className="cursor-pointer border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800 gap-1.5"
                >
                  <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cancel Run</span>
                </Button>
              )}

              {generation.status === "GENERATED" && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isMutating}
                  onClick={() => onRequestPublish(generation)}
                  className="cursor-pointer gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Publish Schedule</span>
                </Button>
              )}
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
