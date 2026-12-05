"use client";

import { useEffect, useMemo, useState } from "react";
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
  useDoctorMe,
  useDoctorPatients,
  useDoctorVisits,
} from "@/features/doctor/hooks/useDoctorData";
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
  const [createSource, setCreateSource] = useState<"appointment" | "walk_in">("appointment");
  const [error, setError] = useState<string | null>(null);

  const loadCreateOptions = open && mode === "create";
  const { data: me } = useDoctorMe();
  const { data: bookedVisits = [] } = useDoctorVisits({ status: "BOOKED" }, loadCreateOptions);
  const { data: patients = [] } = useDoctorPatients();

  const doctorIdFromSession = me?.profile?.id ?? "";
  const availableAppointments = useMemo(
    () => bookedVisits.filter((visit) => !visit.medicalRecordId),
    [bookedVisits]
  );

  useEffect(() => {
    if (!open) return;
    const initial = buildInitialForm(mode, record, patientId);
    if (mode === "create" && doctorIdFromSession && !initial.doctorId) {
      initial.doctorId = doctorIdFromSession;
    }
    setForm(initial);
    setCreateSource(patientId ? "walk_in" : "appointment");
    setError(null);
  }, [open, mode, record, patientId, doctorIdFromSession]);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setError(null);
    }
    onOpenChange(next);
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = () => {
    if (mode === "create") {
      if (createSource === "appointment") {
        if (!form.appointmentId.trim()) {
          setError("Please select a booked appointment (or switch to Walk-in patient).");
          return;
        }
        onCreate({
          appointmentId: form.appointmentId.trim(),
          visitDate: toIso(form.visitDate),
          symptoms: form.symptoms.trim() || undefined,
          clinicalFindings: form.clinicalFindings.trim() || undefined,
          diagnosis: form.diagnosis.trim() || undefined,
          treatmentPlan: form.treatmentPlan.trim() || undefined,
          notes: form.notes.trim() || undefined,
        });
        return;
      }

      const resolvedDoctorId = form.doctorId.trim() || doctorIdFromSession;
      if (!form.patientId.trim() || !resolvedDoctorId) {
        setError("Please select a patient.");
        return;
      }
      onCreate({
        patientId: form.patientId.trim(),
        doctorId: resolvedDoctorId,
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
              ? "Select a booked appointment from your schedule or pick a patient for a walk-in visit."
              : "Only records in DRAFT can be edited. Every change is kept in the audit history."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          {mode === "create" ? (
            <>
              <div className="sm:col-span-2 flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setCreateSource("appointment");
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-1.5 transition-colors ${
                    createSource === "appointment"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  From booked appointment ({availableAppointments.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreateSource("walk_in");
                    set("appointmentId", "");
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-1.5 transition-colors ${
                    createSource === "walk_in"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Walk-in patient
                </button>
              </div>

              {createSource === "appointment" ? (
                <Field label="Booked appointment" className="sm:col-span-2">
                  <select
                    className={inputClass}
                    value={form.appointmentId}
                    onChange={(e) => set("appointmentId", e.target.value)}
                  >
                    <option value="">-- Select an appointment without a record --</option>
                    {availableAppointments.map((apt) => {
                      const timeLabel = apt.startTime
                        ? new Date(apt.startTime).toLocaleString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "";
                      return (
                        <option key={apt.appointmentId} value={apt.appointmentId}>
                          {apt.queueNumber != null ? `#${apt.queueNumber} · ` : ""}
                          {apt.patientName ?? "Unknown patient"}
                          {timeLabel ? ` · ${timeLabel}` : ""}
                          {apt.reason ? ` — ${apt.reason}` : ""}
                        </option>
                      );
                    })}
                  </select>
                </Field>
              ) : (
                <>
                  <Field label="Patient">
                    <select
                      className={inputClass}
                      value={form.patientId}
                      onChange={(e) => set("patientId", e.target.value)}
                    >
                      <option value="">-- Select patient --</option>
                      {patients.map((p) => (
                        <option key={p.patientId} value={p.patientId}>
                          {p.fullName ?? p.email ?? p.patientId.slice(0, 8)}
                          {p.phone ? ` (${p.phone})` : ""}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Responsible doctor">
                    <input
                      className={`${inputClass} bg-muted/40 text-muted-foreground`}
                      value={me?.profile?.name ? `${me.profile.name} (You)` : form.doctorId}
                      readOnly
                    />
                  </Field>
                </>
              )}

              <Field label="Visit date" className="sm:col-span-2">
                <input
                  type="datetime-local"
                  className={inputClass}
                  value={form.visitDate}
                  onChange={(e) => set("visitDate", e.target.value)}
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
