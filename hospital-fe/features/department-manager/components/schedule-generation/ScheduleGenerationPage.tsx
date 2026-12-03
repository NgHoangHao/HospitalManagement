"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AxiosError } from "axios";
import {
  AlertTriangle,
  Ban,
  Building2,
  CalendarCheck2,
  CalendarCog,
  CalendarDays,
  CheckCircle2,
  Eye,
  Gauge,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

import { DepartmentManagerPageShell } from "@/features/department-manager/components/layout/DepartmentManagerPageShell";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import {
  useCancelSchedule,
  usePublishSchedule,
  useScheduleGenerations,
} from "@/features/department-manager/hooks/useScheduleGenerations";
import {
  GenerationStatus,
  ScheduleGenerationItem,
} from "@/features/department-manager/types/schedule-generation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GenerateScheduleDialog } from "./GenerateScheduleDialog";
import { GenerationDetailSheet } from "./GenerationDetailSheet";
import {
  computeCoveragePercent,
  formatMinutesAsHours,
  formatPeriodLabel,
  formatTimestamp,
  getGenerationStatusMeta,
} from "./status-meta";

type StatusFilter = "ALL" | GenerationStatus;

interface ConfirmActionState {
  mode: "PUBLISH" | "CANCEL";
  item: ScheduleGenerationItem;
}

const FILTER_TABS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All Runs" },
  { value: "GENERATED", label: "Draft Ready" },
  { value: "PUBLISHED", label: "Published" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function ScheduleGenerationPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [yearFilter, setYearFilter] = useState<string>("ALL");
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [selectedGenerationId, setSelectedGenerationId] = useState<string | null>(
    null
  );
  const [confirmAction, setConfirmAction] =
    useState<ConfirmActionState | null>(null);

  const { data: currentUser } = useCurrentUser();
  const departmentName = currentUser?.data?.departmentName ?? null;

  const {
    data: generationsData,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useScheduleGenerations();

  const publishMutation = usePublishSchedule();
  const cancelMutation = useCancelSchedule();
  const isMutating = publishMutation.isPending || cancelMutation.isPending;

  const generations = useMemo(() => {
    const list = generationsData ?? [];
    return [...list].sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      if (b.month !== a.month) return b.month - a.month;
      return (b.startedAt ?? "").localeCompare(a.startedAt ?? "");
    });
  }, [generationsData]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(generations.map((item) => item.year)));
    years.sort((a, b) => b - a);
    return years;
  }, [generations]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: generations.length };
    generations.forEach((item) => {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    });
    return counts;
  }, [generations]);

  const filteredGenerations = useMemo(() => {
    return generations.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      if (yearFilter !== "ALL" && String(item.year) !== yearFilter) {
        return false;
      }
      return true;
    });
  }, [generations, statusFilter, yearFilter]);

  const kpis = useMemo(() => {
    const total = generations.length;
    const pendingPublish = generations.filter(
      (item) => item.status === "GENERATED"
    ).length;
    const published = generations.filter(
      (item) => item.status === "PUBLISHED"
    ).length;
    const measurable = generations.filter(
      (item) =>
        (item.status === "GENERATED" || item.status === "PUBLISHED") &&
        item.targetMinutes > 0
    );
    const avgCoverage =
      measurable.length > 0
        ? Math.round(
            measurable.reduce(
              (sum, item) =>
                sum +
                computeCoveragePercent(item.assignedMinutes, item.targetMinutes),
              0
            ) / measurable.length
          )
        : null;

    return { total, pendingPublish, published, avgCoverage };
  }, [generations]);

  const axiosError = error as AxiosError<{ message?: string }> | null;
  const isForbidden = axiosError?.response?.status === 403;

  const handleConfirmAction = () => {
    if (!confirmAction) return;
    const targetId = confirmAction.item.id;

    if (confirmAction.mode === "PUBLISH") {
      publishMutation.mutate(targetId, {
        onSuccess: () => setConfirmAction(null),
      });
    } else {
      cancelMutation.mutate(targetId, {
        onSuccess: () => setConfirmAction(null),
      });
    }
  };

  return (
    <DepartmentManagerPageShell>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Link
              href="/department-manager"
              className="hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            <span>/</span>
            <span className="font-semibold text-primary">
              Schedule Generation
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
            <CalendarCog className="h-6 w-6 text-primary" aria-hidden="true" />
            <span>Schedule Generation</span>
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
            {departmentName && (
              <span className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                <Building2
                  className="h-3.5 w-3.5 text-primary"
                  aria-hidden="true"
                />
                <span className="font-medium text-foreground/80">
                  {departmentName}
                </span>
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              Generate monthly doctor shifts, inspect drafts, and publish to your
              department schedule.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/department-manager/schedule"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors"
          >
            <CalendarDays className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Published Schedule</span>
          </Link>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching || isForbidden}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isFetching ? "animate-spin motion-reduce:animate-none" : ""
              }`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setGenerateDialogOpen(true)}
            disabled={isForbidden}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Generate Schedule</span>
          </button>
        </div>
      </div>

      {isForbidden ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs">
          <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-bold text-lg text-foreground">
            Department Scope Required
          </h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {axiosError?.response?.data?.message ||
              "Your account is not assigned to a department yet. Please contact an administrator."}
          </p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs">
          <h2 className="font-bold text-lg text-foreground">
            Unable to load schedule generations
          </h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {axiosError?.response?.data?.message ||
              "Please check your connection and try again."}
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
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="text-[11px] font-medium">Total Runs</span>
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                {isLoading ? "—" : kpis.total}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Sparkles
                  className="h-3.5 w-3.5 text-amber-600"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium">
                  Drafts Pending Publish
                </span>
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                {isLoading ? "—" : kpis.pendingPublish}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <CalendarCheck2
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium">Published Months</span>
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                {isLoading ? "—" : kpis.published}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Gauge className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="text-[11px] font-medium">
                  Avg. Target Coverage
                </span>
              </div>
              <p className="text-2xl font-extrabold text-foreground">
                {isLoading
                  ? "—"
                  : kpis.avgCoverage !== null
                  ? `${kpis.avgCoverage}%`
                  : "—"}
              </p>
            </div>
          </div>

          {/* Pending Draft Callout */}
          {!isLoading && kpis.pendingPublish > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-xs text-amber-950">
                <Sparkles
                  className="h-4 w-4 text-amber-700 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  You have{" "}
                  <strong className="font-bold">
                    {kpis.pendingPublish} draft{" "}
                    {kpis.pendingPublish === 1 ? "schedule" : "schedules"}
                  </strong>{" "}
                  waiting to be reviewed and published. Draft schedules are not
                  yet visible on the weekly schedule.
                </span>
              </div>
              {statusFilter !== "GENERATED" && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("GENERATED")}
                  className="self-start sm:self-auto text-xs font-bold text-amber-900 underline underline-offset-2 hover:text-amber-950 cursor-pointer"
                >
                  Show drafts only
                </button>
              )}
            </div>
          )}

          {/* Filter Toolbar + Runs Table Card */}
          <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
            <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filter schedule generations by status"
                className="flex items-center gap-1.5 flex-wrap"
              >
                {FILTER_TABS.map((tab) => {
                  const active = statusFilter === tab.value;
                  const count = statusCounts[tab.value] ?? 0;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(tab.value)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                          active
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : "bg-background text-foreground/70"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="generation-year-filter"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Year:
                </label>
                <Select
                  value={yearFilter}
                  onValueChange={(val) => {
                    if (val) setYearFilter(val);
                  }}
                >
                  <SelectTrigger
                    id="generation-year-filter"
                    className="w-28 h-8 text-xs cursor-pointer"
                  >
                    <SelectValue>
                      {yearFilter === "ALL" ? "All years" : yearFilter}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL" className="cursor-pointer text-xs">
                      All years
                    </SelectItem>
                    {availableYears.map((y) => (
                      <SelectItem
                        key={y}
                        value={String(y)}
                        className="cursor-pointer text-xs"
                      >
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="p-4 space-y-2.5" aria-busy="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-14 rounded-xl bg-muted animate-pulse motion-reduce:animate-none"
                  />
                ))}
              </div>
            ) : filteredGenerations.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="mx-auto h-12 w-12 rounded-2xl bg-secondary text-secondary-foreground flex items-center justify-center">
                  <CalendarCog className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-foreground">
                    {generations.length === 0
                      ? "No schedule generations yet"
                      : "No runs match your current filters"}
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    {generations.length === 0
                      ? "Generate your department's first monthly schedule to assign shifts and rooms automatically."
                      : "Try switching back to All Runs or selecting another year."}
                  </p>
                </div>
                {generations.length === 0 ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setGenerateDialogOpen(true)}
                    className="cursor-pointer gap-1.5"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Generate Monthly Schedule</span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStatusFilter("ALL");
                      setYearFilter("ALL");
                    }}
                    className="cursor-pointer"
                  >
                    Reset Filters
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="px-4 text-xs font-semibold">
                      Period
                    </TableHead>
                    <TableHead className="px-4 text-xs font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="px-4 text-xs font-semibold">
                      Doctors
                    </TableHead>
                    <TableHead className="px-4 text-xs font-semibold min-w-[230px]">
                      Workload Coverage
                    </TableHead>
                    <TableHead className="px-4 text-xs font-semibold">
                      Completed / Started
                    </TableHead>
                    <TableHead className="px-4 text-xs font-semibold text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGenerations.map((run) => {
                    const meta = getGenerationStatusMeta(run.status);
                    const Icon = meta.icon;
                    const coverage = computeCoveragePercent(
                      run.assignedMinutes,
                      run.targetMinutes
                    );

                    return (
                      <TableRow
                        key={run.id}
                        className="group cursor-pointer"
                        onClick={() => setSelectedGenerationId(run.id)}
                      >
                        <TableCell className="px-4 py-3.5">
                          <div className="font-bold text-sm text-foreground">
                            {formatPeriodLabel(run.year, run.month)}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {run.departmentName ?? departmentName ?? "Department"}
                          </div>
                        </TableCell>

                        <TableCell className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClassName}`}
                          >
                            <Icon
                              className={`h-3.5 w-3.5 ${
                                meta.spin
                                  ? "animate-spin motion-reduce:animate-none"
                                  : ""
                              }`}
                              aria-hidden="true"
                            />
                            {meta.label}
                          </span>
                          {run.status === "FAILED" && run.errorMessage && (
                            <p className="text-[11px] text-rose-700 mt-1 max-w-[220px] truncate">
                              {run.errorMessage}
                            </p>
                          )}
                        </TableCell>

                        <TableCell className="px-4 py-3.5 text-xs font-semibold text-foreground">
                          {run.totalDoctors > 0 ? `${run.totalDoctors}` : "—"}
                        </TableCell>

                        <TableCell className="px-4 py-3.5">
                          {run.targetMinutes > 0 ? (
                            <div className="space-y-1.5 max-w-[260px]">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-foreground">
                                  {formatMinutesAsHours(run.assignedMinutes)}{" "}
                                  <span className="font-normal text-muted-foreground">
                                    / {formatMinutesAsHours(run.targetMinutes)}
                                  </span>
                                </span>
                                <span className="text-[11px] font-bold text-primary">
                                  {coverage}%
                                </span>
                              </div>
                              <div
                                role="progressbar"
                                aria-label={`Workload coverage for ${formatPeriodLabel(
                                  run.year,
                                  run.month
                                )}`}
                                aria-valuenow={coverage}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                className="h-2 w-full rounded-full bg-muted overflow-hidden"
                              >
                                <div
                                  className={`h-full rounded-full transition-all motion-reduce:transition-none ${
                                    run.shortageMinutes === 0
                                      ? "bg-emerald-500"
                                      : "bg-primary"
                                  }`}
                                  style={{ width: `${coverage}%` }}
                                />
                              </div>
                              {run.shortageMinutes > 0 ? (
                                <div className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800">
                                  <AlertTriangle
                                    className="h-3 w-3 text-amber-600"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {formatMinutesAsHours(run.shortageMinutes)}{" "}
                                    target shortage
                                  </span>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                                  <CheckCircle2
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  <span>Full target met</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>

                        <TableCell className="px-4 py-3.5 text-xs text-muted-foreground">
                          {formatTimestamp(run.completedAt ?? run.startedAt)}
                        </TableCell>

                        <TableCell
                          className="px-4 py-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedGenerationId(run.id)}
                              className="cursor-pointer h-8 px-2.5 text-xs gap-1"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Inspect</span>
                            </Button>

                            {run.status === "GENERATED" && (
                              <Button
                                type="button"
                                size="sm"
                                disabled={isMutating}
                                onClick={() =>
                                  setConfirmAction({
                                    mode: "PUBLISH",
                                    item: run,
                                  })
                                }
                                className="cursor-pointer h-8 px-2.5 text-xs gap-1"
                              >
                                <Send
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Publish</span>
                              </Button>
                            )}

                            {(run.status === "GENERATED" ||
                              run.status === "PUBLISHED") && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isMutating}
                                onClick={() =>
                                  setConfirmAction({
                                    mode: "CANCEL",
                                    item: run,
                                  })
                                }
                                className="cursor-pointer h-8 px-2.5 text-xs border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800 gap-1"
                              >
                                <Ban
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Cancel</span>
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
        </>
      )}

      {/* Generate Monthly Schedule Dialog */}
      <GenerateScheduleDialog
        open={generateDialogOpen}
        onOpenChange={setGenerateDialogOpen}
        departmentName={departmentName}
        existingGenerations={generations}
        onGenerated={(created) => setSelectedGenerationId(created.id)}
      />

      {/* Inspector Right Drawer */}
      <GenerationDetailSheet
        generationId={selectedGenerationId}
        onOpenChange={(open) => {
          if (!open) setSelectedGenerationId(null);
        }}
        onRequestPublish={(item) => setConfirmAction({ mode: "PUBLISH", item })}
        onRequestCancel={(item) => setConfirmAction({ mode: "CANCEL", item })}
        isMutating={isMutating}
      />

      {/* Publish / Cancel Confirmation Dialog */}
      <Dialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setConfirmAction(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-foreground">
              {confirmAction?.mode === "PUBLISH"
                ? `Publish ${
                    confirmAction
                      ? formatPeriodLabel(
                          confirmAction.item.year,
                          confirmAction.item.month
                        )
                      : ""
                  } Schedule?`
                : `Cancel ${
                    confirmAction
                      ? formatPeriodLabel(
                          confirmAction.item.year,
                          confirmAction.item.month
                        )
                      : ""
                  } Schedule?`}
            </DialogTitle>
            <DialogDescription>
              {confirmAction?.mode === "PUBLISH"
                ? "Publishing makes all generated shifts live on your department's weekly schedule and visible to assigned doctors."
                : "Cancelling permanently removes this run's generated shift assignments, summaries, and alerts so you can generate a fresh schedule for this month."}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isMutating}
              onClick={() => setConfirmAction(null)}
              className="cursor-pointer"
            >
              Back
            </Button>
            <Button
              type="button"
              variant={
                confirmAction?.mode === "CANCEL" ? "destructive" : "default"
              }
              disabled={isMutating}
              onClick={handleConfirmAction}
              className="cursor-pointer gap-1.5"
            >
              {isMutating && (
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <span>
                {confirmAction?.mode === "PUBLISH"
                  ? "Confirm Publish"
                  : "Confirm Cancel"}
              </span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DepartmentManagerPageShell>
  );
}
