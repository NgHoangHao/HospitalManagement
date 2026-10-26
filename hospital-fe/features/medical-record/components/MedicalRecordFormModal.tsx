"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  MedicalRecord,
  MedicalRecordCreatePayload,
  MedicalRecordUpdatePayload,
} from "../types";

interface MedicalRecordFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  record?: MedicalRecord | null;
  patientId?: string;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (payload: MedicalRecordCreatePayload) => void;
  onUpdate: (payload: MedicalRecordUpdatePayload) => void;
}

interface FormState {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  visitDate: string;
  symptoms: string;
  clinicalFindings: string;
  diagnosis: string;
  treatmentPlan: string;
  notes: string;
}

const EMPTY: FormState = {
  appointmentId: "",
  patientId: "",
  doctorId: "",
  visitDate: "",
  symptoms: "",
  clinicalFindings: "",
  diagnosis: "",
  treatmentPlan: "",
  notes: "",
};

function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function toIso(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function buildInitialForm(
  mode: "create" | "edit",
  record?: MedicalRecord | null,
  patientId?: string
): FormState {
  if (mode === "edit" && record) {
    return {
      appointmentId: record.appointmentId ?? "",
      patientId: record.patientId ?? "",
      doctorId: record.doctorId ?? "",
      visitDate: toDateTimeLocal(record.visitDate),
      symptoms: record.symptoms ?? "",
      clinicalFindings: record.clinicalFindings ?? "",
      diagnosis: record.diagnosis ?? "",
      treatmentPlan: record.treatmentPlan ?? record.treatment ?? "",
      notes: record.notes ?? "",
    };
  }
  return { ...EMPTY, patientId: patientId ?? "" };
}

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20";

export function MedicalRecordFormModal({
  open,
  mode,
  record,
  patientId,
  pending = false,
  onOpenChange,
  onCreate,
  onUpdate,
}: MedicalRecordFormModalProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialForm(mode, record, patientId));
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      // Re-seed the form so the next opening starts from the current props.
      setForm(buildInitialForm(mode, record, patientId));
      setError(null);
    }
    onOpenChange(next);
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
    if (mode === "create") {
      if (!form.appointmentId && (!form.patientId.trim() || !form.doctorId.trim())) {
        setError("Provide an appointment id, or both patient id and doctor id.");
        return;
      }
      onCreate({
        appointmentId: form.appointmentId.trim() || undefined,
        patientId: form.appointmentId ? undefined : form.patientId.trim(),
        doctorId: form.appointmentId ? undefined : form.doctorId.trim(),
        visitDate: toIso(form.visitDate),
        symptoms: form.symptoms.trim() || undefined,
        clinicalFindings: form.clinicalFindings.trim() || undefined,
        diagnosis: form.diagnosis.trim() || undefined,
        treatmentPlan: form.treatmentPlan.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });
      return;
    }
    onUpdate({
      visitDate: toIso(form.visitDate),
      symptoms: form.symptoms.trim(),
      clinicalFindings: form.clinicalFindings.trim(),
      diagnosis: form.diagnosis.trim(),
      treatmentPlan: form.treatmentPlan.trim(),
      notes: form.notes.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "New medical record" : "Edit medical record"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Link the record to an appointment, or enter the patient and doctor ids for a walk-in visit."
              : "Only records in DRAFT can be edited. Every change is kept in the audit history."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          {mode === "create" ? (
            <>
              <Field label="Appointment id (optional)">
                <input
                  className={inputClass}
                  value={form.appointmentId}
                  onChange={(e) => set("appointmentId", e.target.value)}
                  placeholder="Leave empty for a walk-in visit"
                />
              </Field>
              <Field label="Visit date">
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={form.visitDate}
                  onChange={(e) => set("visitDate", e.target.value)}
                />
              </Field>
              <Field label="Patient id">
                <input
                  className={inputClass}
                  value={form.patientId}
                  disabled={Boolean(form.appointmentId)}
                  onChange={(e) => set("patientId", e.target.value)}
                  placeholder="Patient UUID"
                />
              </Field>
              <Field label="Doctor id">
                <input
                  className={inputClass}
                  value={form.doctorId}
                  disabled={Boolean(form.appointmentId)}
                  onChange={(e) => set("doctorId", e.target.value)}
                  placeholder="Doctor UUID (must be you)"
                />
              </Field>
            </>
          ) : (
            <Field label="Visit date" className="sm:col-span-2">
              <input
                type="datetime-local"
                className={inputClass}
                value={form.visitDate}
                onChange={(e) => set("visitDate", e.target.value)}
              />
            </Field>
          )}

          <Field label="Symptoms" className="sm:col-span-2">
            <textarea
              rows={2}
              className={inputClass}
              value={form.symptoms}
              onChange={(e) => set("symptoms", e.target.value)}
            />
          </Field>
          <Field label="Clinical findings" className="sm:col-span-2">
            <textarea
              rows={2}
              className={inputClass}
              value={form.clinicalFindings}
              onChange={(e) => set("clinicalFindings", e.target.value)}
            />
          </Field>
          <Field label="Diagnosis" className="sm:col-span-2">
            <textarea
              rows={2}
              className={inputClass}
              value={form.diagnosis}
              onChange={(e) => set("diagnosis", e.target.value)}
            />
          </Field>
          <Field label="Treatment plan" className="sm:col-span-2">
            <textarea
              rows={2}
              className={inputClass}
              value={form.treatmentPlan}
              onChange={(e) => set("treatmentPlan", e.target.value)}
            />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <textarea
              rows={2}
              className={inputClass}
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </Field>
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {mode === "create" ? "Create record" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-semibold text-foreground">{label}</label>
      {children}
    </div>
  );
}
