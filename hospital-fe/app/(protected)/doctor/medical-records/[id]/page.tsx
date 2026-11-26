"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  Calendar,
  CheckCircle2,
  History,
  Loader2,
  Pencil,
  Stethoscope,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MedicalRecordStatusBadge } from "@/features/medical-record/components/MedicalRecordStatusBadge";
import { MedicalRecordFormModal } from "@/features/medical-record/components/MedicalRecordFormModal";
import { CancelReasonDialog } from "@/features/medical-record/components/CancelReasonDialog";
import { OrderedServicesPanel } from "@/features/medical-record/components/OrderedServicesPanel";
import { TestResultPanel } from "@/features/medical-record/components/TestResultPanel";
import { isServicePending } from "@/features/medical-record/types/serviceRequest";
import {
  useCancelMedicalRecord,
  useConfirmMedicalRecord,
  useMedicalRecord,
  useUpdateMedicalRecord,
} from "@/features/medical-record/hooks/useMedicalRecords";
import { isRecordCancellable, isRecordEditable } from "@/features/medical-record/types";

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

function Block({ title, content }: { title: string; content: string | null | undefined }) {
  return (
    <div className="rounded-2xl border border-border bg-muted/20 p-4">
      <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </h4>
      <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{content || "—"}</p>
    </div>
  );
}

export default function DoctorMedicalRecordDetailPage() {
  const params = useParams();
  const recordId = params.id as string;

  const { data: record, isLoading, isError, error } = useMedicalRecord(recordId);
  const updateMutation = useUpdateMedicalRecord(recordId);
  const confirmMutation = useConfirmMedicalRecord(recordId);
  const cancelMutation = useCancelMedicalRecord(recordId);

  const [editOpen, setEditOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pendingServicesCount, setPendingServicesCount] = useState(0);

  if (isLoading) {
    return (
      <div className="flex h-72 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading medical record...
      </div>
    );
  }

  if (isError || !record) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-3xl border border-border bg-card p-8 text-center">
        <p className="text-sm font-semibold text-destructive">Medical record unavailable</p>
        <p className="text-xs text-muted-foreground">{(error as Error)?.message}</p>
        <Link href="/doctor/medical-records" className="inline-block text-xs font-bold text-primary">
          Back to medical records
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/doctor/medical-records"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to medical records
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isRecordEditable(record.status) && (
            <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil /> Edit
            </Button>
          )}
          {record.status === "DRAFT" && (
            <Button
              size="sm"
              variant="secondary"
              disabled={confirmMutation.isPending || pendingServicesCount > 0}
              title={
                pendingServicesCount > 0
                  ? "Confirm completed or cancel all ordered services before signing the record"
                  : undefined
              }
              onClick={() => confirmMutation.mutate()}
            >
              {confirmMutation.isPending ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
              Confirm{pendingServicesCount > 0 ? ` (${pendingServicesCount} pending)` : ""}
            </Button>
          )}
          {isRecordCancellable(record.status) && (
            <Button size="sm" variant="destructive" onClick={() => setCancelOpen(true)}>
              <Ban /> Cancel
            </Button>
          )}
        </div>
      </div>

      <section className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-mono text-xl font-black text-foreground">
                {record.recordCode ?? record.recordId}
              </h1>
              <MedicalRecordStatusBadge status={record.status} />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5" /> {record.patientName ?? "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Stethoscope className="h-3.5 w-3.5" /> {record.doctorName ?? "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {formatDateTime(record.visitDate)}
              </span>
            </p>
          </div>
          <div className="text-right text-[11px] text-muted-foreground">
            <p>Department: {record.departmentName ?? "—"}</p>
            <p>Appointment: {record.appointmentId ?? "Walk-in"}</p>
            <p>Last update: {formatDateTime(record.updatedAt)}</p>
          </div>
        </header>

        {record.status === "CANCELLED" && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2 text-xs font-medium text-destructive">
            Cancelled on {formatDateTime(record.cancelledAt)}
            {record.cancelReason ? ` — ${record.cancelReason}` : ""}
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          <Block title="Symptoms" content={record.symptoms} />
          <Block title="Clinical findings" content={record.clinicalFindings} />
          <Block title="Diagnosis" content={record.diagnosis} />
          <Block
            title="Treatment plan"
            content={record.treatmentPlan ?? record.treatment}
          />
          <div className="md:col-span-2">
            <Block title="Notes" content={record.notes} />
          </div>
        </div>
      </section>

      <OrderedServicesPanel
        recordId={record.recordId}
        recordStatus={record.status}
        onRequestsChange={(reqs) =>
          setPendingServicesCount(reqs.filter((r) => isServicePending(r.status)).length)
        }
      />

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <TestResultPanel
          recordId={record.recordId}
          recordStatus={record.status}
          results={record.testResults}
        />
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <History className="h-4 w-4 text-primary" /> Audit history ({record.history.length})
        </h3>
        {record.history.length === 0 ? (
          <p className="text-xs text-muted-foreground">No history entries yet.</p>
        ) : (
          <ol className="space-y-2 border-l border-border pl-4">
            {record.history.map((entry) => (
              <li key={entry.historyId} className="text-xs">
                <span className="font-bold text-foreground">{entry.action}</span>
                <span className="text-muted-foreground"> · {formatDateTime(entry.createdAt)}</span>
                {entry.reason && (
                  <span className="text-muted-foreground"> · {entry.reason}</span>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <MedicalRecordFormModal
        open={editOpen}
        mode="edit"
        record={record}
        pending={updateMutation.isPending}
        onOpenChange={setEditOpen}
        onCreate={() => undefined}
        onUpdate={(payload) => updateMutation.mutate(payload, { onSuccess: () => setEditOpen(false) })}
      />

      <CancelReasonDialog
        open={cancelOpen}
        title="Cancel medical record"
        description="The record is kept for the audit trail and pending test results will be cancelled."
        pending={cancelMutation.isPending}
        onOpenChange={setCancelOpen}
        onConfirm={(reason) => cancelMutation.mutate(reason, { onSuccess: () => setCancelOpen(false) })}
      />
    </div>
  );
}
