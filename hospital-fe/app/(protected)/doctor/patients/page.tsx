'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  FolderHeart,
  Search,
  ShieldAlert,
  Activity,
  ChevronRight,
  Pill,
  Phone,
  Mail,
  AlertTriangle,
} from 'lucide-react';
import { useDoctorPatients } from '@/features/doctor/hooks/useDoctorData';
import { doctorKeys } from '@/features/doctor/hooks/useDoctorData';
import { medicalRecordService } from '@/features/medical-record/services/medicalRecord.service';

function patientAge(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) return null;
  const born = new Date(dateOfBirth);
  if (Number.isNaN(born.getTime())) return null;
  return Math.max(0, Math.floor((Date.now() - born.getTime()) / (365.25 * 24 * 60 * 60 * 1000)));
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN');
}

function genderLabel(gender: string | null): string {
  if (gender === 'MALE') return 'Male';
  if (gender === 'FEMALE') return 'Female';
  return 'Other';
}

export default function DoctorPatientsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const { data: patients = [], isLoading, isError } = useDoctorPatients(searchQuery);

  const selectedPatient =
    patients.find((p) => p.patientId === selectedPatientId) ?? patients[0] ?? null;

  const activePatientId = selectedPatient?.patientId ?? '';

  const { data: history = [], isLoading: historyLoading } = useQuery({
    queryKey: [...doctorKeys.all, 'patient-history', activePatientId],
    queryFn: () => medicalRecordService.getPatientHistory(activePatientId),
    enabled: Boolean(activePatientId),
  });

  const sortedHistory = useMemo(
    () =>
      [...history].sort((a, b) => {
        const da = a.visitDate ? new Date(a.visitDate).getTime() : 0;
        const db = b.visitDate ? new Date(b.visitDate).getTime() : 0;
        return db - da;
      }),
    [history]
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <FolderHeart className="w-7 h-7 text-primary" />
          Electronic Medical Records (EMR)
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Patient health history, longitudinal records and previous clinical visits.
        </p>
      </div>

      {isError && (
        <div className="flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          <AlertTriangle className="w-4 h-4" />
          Could not load your patients.
        </div>
      )}

      {/* Grid: Patient List (Left 1 col) & EMR Details (Right 2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Patient Directory List */}
        <div className="lg:col-span-1 rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, phone or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-background border border-border text-foreground focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2 max-h-[280px] lg:max-h-[600px] overflow-y-auto pr-1">
            {isLoading && patients.length === 0 && (
              <div className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-2xl bg-muted/50 animate-pulse" />
                ))}
              </div>
            )}

            {patients.map((p) => {
              const isSelected = p.patientId === activePatientId;
              const age = patientAge(p.dateOfBirth);
              return (
                <div
                  key={p.patientId}
                  onClick={() => setSelectedPatientId(p.patientId)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-sm'
                      : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs ring-1 ring-border">
                      {(p.fullName ?? '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-xs text-foreground truncate">{p.fullName ?? 'Unknown'}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {p.totalVisits} visits{age != null ? ` • ${age} yrs` : ''}
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                </div>
              );
            })}

            {!isLoading && patients.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-8">
                No patients match your search.
              </p>
            )}
          </div>
        </div>

        {/* Selected Patient EMR Detailed View */}
        <div className="lg:col-span-2 rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-6 shadow-sm space-y-5 sm:space-y-6">
          {selectedPatient ? (
            <>
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg ring-2 ring-primary/20">
                    {(selectedPatient.fullName ?? '?').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {selectedPatient.fullName ?? 'Unknown patient'}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {genderLabel(selectedPatient.gender)}
                      {patientAge(selectedPatient.dateOfBirth) != null
                        ? `, ${patientAge(selectedPatient.dateOfBirth)} years old`
                        : ''}
                      {selectedPatient.bloodType ? (
                        <>
                          {' • Blood: '}
                          <span className="font-bold text-foreground">{selectedPatient.bloodType}</span>
                        </>
                      ) : null}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground mt-1">
                      {selectedPatient.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {selectedPatient.phone}
                        </span>
                      )}
                      {selectedPatient.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {selectedPatient.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/doctor/medical-records?patientId=${selectedPatient.patientId}`}
                    className="px-4 py-2 rounded-xl bg-muted text-foreground font-semibold text-xs hover:bg-muted/70 transition-all text-center"
                  >
                    View Medical Records
                  </Link>
                  <Link
                    href="/doctor/appointments"
                    className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-all text-center"
                  >
                    Appointment Desk
                  </Link>
                </div>
              </div>

              {/* Visit statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/40 border border-border text-xs">
                  <p className="font-bold text-foreground mb-2">Visit Summary</p>
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                    <span>
                      Total visits: <strong className="text-foreground">{selectedPatient.totalVisits}</strong>
                    </span>
                    <span>
                      Completed: <strong className="text-foreground">{selectedPatient.completedVisits}</strong>
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Last visit: {formatDate(selectedPatient.lastVisitAt)}
                    {selectedPatient.lastReason ? ` • ${selectedPatient.lastReason}` : ''}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-400">
                  <div className="flex items-center gap-1.5 font-bold mb-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>Allergies Recorded:</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    No allergy records are available from the server for this patient.
                  </p>
                </div>
              </div>

              {/* Longitudinal Clinical History Timeline */}
              <div>
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  Past Clinical Encounters & Prescriptions
                </h3>

                {historyLoading ? (
                  <div className="space-y-3">
                    {[0, 1].map((i) => (
                      <div key={i} className="h-24 rounded-2xl bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : sortedHistory.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No medical records yet for this patient.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {sortedHistory.map((visit) => (
                      <div
                        key={visit.recordId}
                        className="p-4 rounded-2xl bg-muted/20 border border-border space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-foreground">
                            {visit.recordCode ?? visit.recordId.slice(0, 8)}
                          </span>
                          <span className="text-muted-foreground font-mono">
                            {formatDate(visit.visitDate)}
                            {visit.doctorName ? ` (${visit.doctorName})` : ''}
                          </span>
                        </div>
                        {visit.diagnosis && (
                          <p className="text-xs text-muted-foreground">
                            Diagnosis:{' '}
                            <span className="font-semibold text-foreground">{visit.diagnosis}</span>
                          </p>
                        )}
                        {visit.treatmentPlan && (
                          <p className="text-xs text-muted-foreground">
                            Treatment: <span className="text-foreground">{visit.treatmentPlan}</span>
                          </p>
                        )}
                        {visit.prescriptions.length > 0 && (
                          <div className="flex items-start gap-2 text-[11px] text-primary pt-1">
                            <Pill className="w-3.5 h-3.5 mt-0.5" />
                            <span>
                              Prescribed:{' '}
                              {visit.prescriptions.map((p) => p.medicineName).join(', ')}
                            </span>
                          </div>
                        )}
                        <Link
                          href={`/doctor/medical-records/${visit.recordId}`}
                          className="inline-block text-[11px] font-semibold text-primary hover:underline"
                        >
                          Open record →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            !isLoading && (
              <div className="text-center py-16 text-xs text-muted-foreground">
                Select a patient to see their medical history.
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
