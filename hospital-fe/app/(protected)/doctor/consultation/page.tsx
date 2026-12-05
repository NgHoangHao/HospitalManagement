'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Stethoscope,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';
import { useDoctorQueue, useDoctorMe } from '@/features/doctor/hooks/useDoctorData';

export default function DoctorConsultationIndexPage() {
  const { data: queue = [], isLoading } = useDoctorQueue();
  const { data: me } = useDoctorMe();

  const waitingPatients = useMemo(() => queue.filter((p) => p.status === 'waiting'), [queue]);

  // The patient already opened (medical record started) and not finished yet.
  const activePatient = useMemo(
    () => queue.find((p) => p.medicalRecordId && p.status !== 'completed') ?? null,
    [queue]
  );

  const roomLabel = me?.profile?.room || '';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Stethoscope className="w-7 h-7 text-primary" />
            Clinical Desk Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Select an active patient or start a consultation from the waiting room.
          </p>
        </div>
      </div>

      {/* Active Consultation Spotlight */}
      {activePatient ? (
        <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-500/15 via-emerald-500/5 to-card border border-emerald-500/30 p-4 sm:p-8 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center font-bold text-base sm:text-lg ring-2 ring-emerald-500/40">
                {activePatient.patientName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  ● Active in Consultation{roomLabel ? ` – ${roomLabel}` : ''}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-foreground mt-0.5 truncate">
                  {activePatient.patientName} ({activePatient.ticketNumber})
                </h2>
                {activePatient.chiefComplaint && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    Complaint: &ldquo;{activePatient.chiefComplaint}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <Link
              href={`/doctor/consultation/${activePatient.ticketId}`}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-900/30 transition-all active:scale-95 w-full md:w-auto"
            >
              <span>Continue Consultation Desk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-card border border-border p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            {isLoading ? 'Loading queue...' : 'No Consultation In Progress'}
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            Choose a waiting patient below or head to the Live Queue Controller to announce the next ticket.
          </p>
          <div className="mt-4">
            <Link
              href="/doctor/queue"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Go to Queue Controller</span>
            </Link>
          </div>
        </div>
      )}

      {/* Waiting List for Quick Access */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-sm">
        <h3 className="text-base font-bold text-foreground mb-4">Waiting Room Directory</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {waitingPatients.map((patient) => (
            <div
              key={patient.ticketId}
              className="p-4 rounded-2xl bg-muted/40 border border-border hover:border-primary/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-primary text-sm">{patient.ticketNumber}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-background border border-border text-muted-foreground">
                    {patient.priority.replace('_', '-')}
                  </span>
                </div>
                <h4 className="font-bold text-foreground text-sm">{patient.patientName}</h4>
                {patient.chiefComplaint && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    &ldquo;{patient.chiefComplaint}&rdquo;
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">{patient.checkInTime}</span>
                <Link
                  href={`/doctor/consultation/${patient.ticketId}`}
                  className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors"
                >
                  Start Exam
                </Link>
              </div>
            </div>
          ))}
          {waitingPatients.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
              {isLoading ? 'Loading queue...' : 'No patients currently waiting.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
