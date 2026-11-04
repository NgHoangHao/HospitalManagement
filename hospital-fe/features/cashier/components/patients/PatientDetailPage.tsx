"use client";

import Link from "next/link";
import { ArrowLeft, UserX } from "lucide-react";

import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";
import { PatientProfileHeader } from "@/features/cashier/components/patients/PatientProfileHeader";
import { PatientDigitalCard } from "@/features/cashier/components/patients/PatientDigitalCard";
import { PatientVitalsCards } from "@/features/cashier/components/patients/PatientVitalsCards";
import { BloodPressureChart } from "@/features/cashier/components/patients/BloodPressureChart";
import { MedicalInfoSection } from "@/features/cashier/components/patients/MedicalInfoSection";
import { PrescriptionTable } from "@/features/cashier/components/patients/PrescriptionTable";
import { HealthReportsList } from "@/features/cashier/components/patients/HealthReportsList";
import { PatientNoteCard } from "@/features/cashier/components/patients/PatientNoteCard";
import { PatientAppointmentsTable } from "@/features/cashier/components/patients/PatientAppointmentsTable";
import { usePatientDetail } from "@/features/cashier/hooks/usePatientDetail";

const PATIENTS_PATH = "/cashier/patient-management";

interface PatientDetailPageProps {
  patientId: string;
}

export function PatientDetailPage({ patientId }: PatientDetailPageProps) {
  const { patient, loading } = usePatientDetail(patientId);

  return (
    <CashierPageShell>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href={PATIENTS_PATH}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted"
            aria-label="Back to patients list"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <nav className="mb-0.5 text-xs text-muted-foreground">
              <span>Patients</span> /{" "}
              <span className="font-medium text-foreground">Patient Details</span>
            </nav>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Patient Overview
            </h1>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span>Loading patient record...</span>
          </div>
        </div>
      ) : !patient ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <UserX className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Patient Not Found</h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            No patient record matches ID{" "}
            <span className="font-mono font-semibold">#{patientId}</span>.
          </p>
          <Link
            href={PATIENTS_PATH}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            Back to Patients List
          </Link>
        </div>
      ) : (
        <div className="space-y-5 lg:space-y-6">
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-8">
              <PatientProfileHeader patient={patient} />
            </div>
            <div className="lg:col-span-4">
              <PatientDigitalCard
                memberCard={patient.memberCard}
                patientName={patient.name}
              />
            </div>
          </div>

          <PatientVitalsCards vitals={patient.vitals} />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-7">
              <BloodPressureChart data={patient.bloodPressureData} />
            </div>
            <div className="lg:col-span-5">
              <MedicalInfoSection
                conditions={patient.conditions}
                allergies={patient.allergies}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-8">
              <PrescriptionTable medications={patient.medications} />
            </div>
            <div className="lg:col-span-4">
              <HealthReportsList reports={patient.healthReports} />
            </div>
          </div>

          <PatientNoteCard doctorNote={patient.doctorNote} />

          <PatientAppointmentsTable appointments={patient.appointments} />
        </div>
      )}
    </CashierPageShell>
  );
}
