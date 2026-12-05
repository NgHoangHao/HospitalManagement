"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Plus,
  Search,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MedicalRecordStatusBadge } from "@/features/medical-record/components/MedicalRecordStatusBadge";
import { MedicalRecordFormModal } from "@/features/medical-record/components/MedicalRecordFormModal";
import {
  useCreateMedicalRecord,
  useMedicalRecords,
} from "@/features/medical-record/hooks/useMedicalRecords";
import {
  MedicalRecordPageRequest,
  MedicalRecordStatus,
} from "@/features/medical-record/types";

const STATUS_TABS: Array<{ value: "ALL" | MedicalRecordStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "DRAFT", label: "Draft" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

export default function DoctorMedicalRecordsPage() {
  const searchParams = useSearchParams();
  const patientId = searchParams.get("patientId") ?? undefined;

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [status, setStatus] = useState<"ALL" | MedicalRecordStatus>(
    searchParams.get("status") as MedicalRecordStatus | null ?? "ALL"
  );
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const request = useMemo<MedicalRecordPageRequest>(
    () => ({
      page,
      size,
      sortDirection: "DESC",
      search: appliedSearch || undefined,
      filter: {
        ...(status !== "ALL" ? { status } : {}),
        ...(patientId ? { patientId } : {}),
      },
    }),
    [page, size, appliedSearch, status, patientId]
  );

  const { data, isLoading, isError, error, isFetching } = useMedicalRecords(request);
  const createMutation = useCreateMedicalRecord();

  const records = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalElements = data?.totalElements ?? 0;

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            <FileText className="h-7 w-7 text-primary" />
            Medical Records
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Consultation records you are responsible for, with the test results attached to each one.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus /> New record
        </Button>
      </div>

      {patientId && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-2 text-xs text-foreground">
          Filtered by patient <span className="font-mono font-semibold">{patientId}</span>
        </div>
      )}

      <div className="space-y-4 rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-border bg-muted p-1 text-xs font-medium">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setStatus(tab.value);
                  setPage(1);
                }}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-all",
                  status === tab.value
                    ? "bg-background font-bold text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:min-w-[240px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    setPage(1);
                    setAppliedSearch(search.trim());
                  }
                }}
                placeholder="Search code, diagnosis, patient..."
                className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPage(1);
                setAppliedSearch(search.trim());
              }}
            >
              Search
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-56 items-center justify-center gap-2 rounded-2xl border border-border text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading medical records...
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-8 text-center">
            <p className="text-sm font-semibold text-destructive">Could not load medical records</p>
            <p className="mt-1 text-xs text-muted-foreground">{(error as Error)?.message}</p>
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-5 py-12 text-center">
            <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2 text-sm font-semibold text-foreground">No records found</p>
            <p className="text-xs text-muted-foreground">
              Create a record for an appointment or a walk-in visit.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Record</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Visit date</th>
                    <th className="px-4 py-3">Diagnosis</th>
                    <th className="px-4 py-3">Tests</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {records.map((record) => (
                    <tr key={record.recordId} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <Link
                          href={`/doctor/medical-records/${record.recordId}`}
                          className="font-mono text-xs font-bold text-primary hover:underline"
                        >
                          {record.recordCode ?? record.recordId.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{record.patientName ?? "—"}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {record.departmentName ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(record.visitDate)}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-xs text-foreground">
                        {record.diagnosis ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-foreground">
                        {record.testResultCount}
                      </td>
                      <td className="px-4 py-3">
                        <MedicalRecordStatusBadge status={record.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/doctor/medical-records/${record.recordId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          Open <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {totalElements > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 px-1 pt-1 text-xs text-muted-foreground sm:flex-row">
            <div className="flex items-center gap-2">
              <span>
                Showing {(page - 1) * size + 1}–{Math.min(page * size, totalElements)} of{" "}
                {totalElements}
              </span>
              {isFetching && <Loader2 className="h-3 w-3 animate-spin" />}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={size}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-border bg-background px-2 py-1"
              >
                {[10, 20, 50].map((option) => (
                  <option key={option} value={option}>
                    {option} / page
                  </option>
                ))}
              </select>
              <Button
                size="icon-sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft />
              </Button>
              <span className="font-semibold text-foreground">
                {page} / {totalPages}
              </span>
              <Button
                size="icon-sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                aria-label="Next page"
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </div>

      <MedicalRecordFormModal
        open={createOpen}
        mode="create"
        patientId={patientId}
        pending={createMutation.isPending}
        onOpenChange={setCreateOpen}
        onCreate={(payload) => createMutation.mutate(payload, { onSuccess: () => setCreateOpen(false) })}
        onUpdate={() => undefined}
      />
    </div>
  );
}
