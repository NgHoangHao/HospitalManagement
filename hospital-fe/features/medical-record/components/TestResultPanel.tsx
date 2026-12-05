"use client";

import { useState } from "react";
import { Ban, CheckCircle2, FlaskConical, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  isTestResultCancellable,
  isTestResultEditable,
  MedicalRecordStatus,
  TestResult,
} from "../types";
import { TestResultStatusBadge, TestResultFlagBadge } from "./MedicalRecordStatusBadge";
import { TestResultFormModal } from "./TestResultFormModal";
import { CancelReasonDialog } from "./CancelReasonDialog";
import {
  useCancelTestResult,
  useCreateTestResult,
  useUpdateTestResult,
  useVerifyTestResult,
} from "../hooks/useTestResults";

interface TestResultPanelProps {
  recordId: string;
  recordStatus: MedicalRecordStatus;
  results: TestResult[];
}

function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  const origin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1").replace(
    /\/api\/v1\/?$/,
    ""
  );
  return `${origin}${url.startsWith("/") ? "" : "/"}${url}`;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

export function TestResultPanel({ recordId, recordStatus, results }: TestResultPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TestResult | null>(null);
  const [cancelTarget, setCancelTarget] = useState<TestResult | null>(null);

  const createMutation = useCreateTestResult(recordId);
  const updateMutation = useUpdateTestResult(recordId, editing?.testResultId ?? "");
  const verifyMutation = useVerifyTestResult(recordId);
  const cancelMutation = useCancelTestResult(recordId);

  const canAdd = recordStatus !== "CANCELLED";

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <FlaskConical className="h-4 w-4 text-primary" />
          Test results ({results.length})
        </h3>
        {canAdd && (
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus /> Add test result
          </Button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
          <FlaskConical className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-2 text-sm font-semibold text-foreground">No test results yet</p>
          <p className="text-xs text-muted-foreground">
            Lab results entered for this record will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((result) => (
            <article
              key={result.testResultId}
              className={cn(
                "rounded-2xl border bg-card p-4 shadow-sm",
                result.status === "CANCELLED" && "opacity-70"
              )}
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground">{result.testName}</h4>
                    <TestResultStatusBadge status={result.status} />
                    {result.testType && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        {result.testType}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Test date: {formatDateTime(result.testDate)} · Performed by:{" "}
                    {result.performedByName ?? "—"}
                    {result.verifiedByName ? ` · Verified by: ${result.verifiedByName}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {isTestResultEditable(result.status) && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setEditing(result);
                        setFormOpen(true);
                      }}
                    >
                      <Pencil /> Edit
                    </Button>
                  )}
                  {(result.status === "DRAFT" || result.status === "COMPLETED") && (
                    <Button
                      size="xs"
                      variant="secondary"
                      disabled={verifyMutation.isPending || recordStatus === "CANCELLED"}
                      onClick={() => verifyMutation.mutate(result.testResultId)}
                    >
                      <CheckCircle2 /> Verify
                    </Button>
                  )}
                  {isTestResultCancellable(result.status) && recordStatus !== "CANCELLED" && (
                    <Button size="xs" variant="destructive" onClick={() => setCancelTarget(result)}>
                      <Ban /> Cancel
                    </Button>
                  )}
                </div>
              </header>

              {result.interpretation && (
                <p className="mt-2 rounded-xl bg-muted/40 px-3 py-2 text-xs text-foreground">
                  {result.interpretation}
                </p>
              )}

              {resolveMediaUrl(result.testResultUrl) && (
                <div className="mt-3">
                  <a
                    href={resolveMediaUrl(result.testResultUrl)!}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveMediaUrl(result.testResultUrl)!}
                      alt={result.testName}
                      className="max-h-56 rounded-xl border border-border object-contain"
                    />
                  </a>
                </div>
              )}

              {result.items.length > 0 && (
                <div className="mt-3 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-xs">
                    <thead className="bg-muted/40 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Indicator</th>
                        <th className="px-3 py-2 text-left font-semibold">Value</th>
                        <th className="px-3 py-2 text-left font-semibold">Unit</th>
                        <th className="px-3 py-2 text-left font-semibold">Reference</th>
                        <th className="px-3 py-2 text-left font-semibold">Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {result.items.map((item) => (
                        <tr key={item.itemId}>
                          <td className="px-3 py-2 font-semibold text-foreground">{item.name}</td>
                          <td className="px-3 py-2 text-primary">{item.value ?? "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground">{item.unit ?? "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground">
                            {item.referenceRange ?? "—"}
                          </td>
                          <td className="px-3 py-2">
                            <TestResultFlagBadge flag={item.flag} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {result.status === "CANCELLED" && result.cancelReason && (
                <p className="mt-2 text-[11px] font-medium text-destructive">
                  Cancelled: {result.cancelReason}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <TestResultFormModal
        open={formOpen}
        mode={editing ? "edit" : "create"}
        recordId={recordId}
        testResult={editing}
        pending={createMutation.isPending || updateMutation.isPending}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        onCreate={(payload) =>
          createMutation.mutate(payload, { onSuccess: () => setFormOpen(false) })
        }
        onUpdate={(payload) =>
          updateMutation.mutate(payload, { onSuccess: () => setFormOpen(false) })
        }
      />

      <CancelReasonDialog
        open={Boolean(cancelTarget)}
        title="Cancel test result"
        description="The result is kept for the audit trail. A reason is required."
        confirmLabel="Cancel result"
        pending={cancelMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        onConfirm={(reason) => {
          if (!cancelTarget) return;
          cancelMutation.mutate(
            { testResultId: cancelTarget.testResultId, reason },
            { onSuccess: () => setCancelTarget(null) }
          );
        }}
      />
    </section>
  );
}
