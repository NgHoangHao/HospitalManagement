'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Users,
  AlertTriangle,
  FileCheck,
  Stethoscope,
  ChevronRight,
  PhoneCall,
  Calendar,
  Activity,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  useDoctorMe,
  useDoctorQueue,
  useDoctorTodaySchedule,
} from '@/features/doctor/hooks/useDoctorData';
import { resolveDoctorLocation } from '@/features/doctor/services/doctorApiService';
import { QueuePatient } from '@/features/doctor/types';

export default function DoctorDashboardPage() {
  const router = useRouter();
  const { data: me } = useDoctorMe();
  const { data: queue = [], isLoading, isError } = useDoctorQueue();
  const { data: todaySchedules = [] } = useDoctorTodaySchedule();
  const [calling, setCalling] = useState(false);
  const profile = me?.profile;

  const location = useMemo(() => resolveDoctorLocation(todaySchedules), [todaySchedules]);
  const departmentName = profile?.department || location.department;
  const roomLabel = profile?.room || location.room;

  const waitingPatients = useMemo(() => queue.filter((p) => p.status === 'waiting'), [queue]);
  const inConsultationPatients = useMemo(
    () => queue.filter((p) => p.status === 'in_consultation'),
    [queue]
  );
  const emergencyCount = useMemo(
    () => waitingPatients.filter((p) => p.priority === 'emergency').length,
    [waitingPatients]
  );
  const completedCount = useMemo(
    () => queue.filter((p) => p.status === 'completed').length,
    [queue]
  );

  // The visit the doctor is consulting now: the earliest ticket already opened
  // (medical record drafted) and not finished, or the head of the waiting queue.
  const currentPatient: QueuePatient | null = useMemo(() => {
    return inConsultationPatients[0] ?? waitingPatients[0] ?? null;
  }, [inConsultationPatients, waitingPatients]);

  const queueRows = useMemo(
    () => [...inConsultationPatients, ...waitingPatients].slice(0, 5),
    [inConsultationPatients, waitingPatients]
  );

  const handleCallNext = () => {
    const next = waitingPatients[0];
    if (!next) return;
    setCalling(true);
    toast.success(`Calling ${next.patientName} (${next.ticketNumber}) to consultation`);
    router.push(`/doctor/consultation/${next.ticketId}`);
  };

  return (
    <div className="space-y-5 sm:space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Hero */}
      <div className="rounded-2xl sm:rounded-3xl p-4 sm:p-8 bg-gradient-to-r from-primary/15 via-primary/5 to-card border border-primary/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-2.5 sm:mb-3">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>{departmentName || profile?.specialty || 'Doctor Workspace'}</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-foreground">
              Welcome back, {profile?.name ?? 'Doctor'}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-xl">
              You have <span className="text-foreground font-semibold">{waitingPatients.length} patients</span> waiting in queue.
              {emergencyCount > 0 && (
                <span className="text-rose-600 font-semibold ml-1">
                  ({emergencyCount} emergency triage cases require immediate attention)
                </span>
              )}
            </p>
          </div>

          {/* Quick Action Button */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
            <button
              onClick={handleCallNext}
              disabled={waitingPatients.length === 0 || calling}
              className="flex items-center justify-center gap-2.5 px-5 py-2.5 sm:py-3 rounded-2xl bg-primary text-primary-foreground font-semibold text-xs sm:text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PhoneCall className="w-4 h-4 animate-bounce" />
              <span>{calling ? 'Opening...' : 'Call Next Patient'}</span>
            </button>
            <Link
              href="/doctor/consultation"
              className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-2xl bg-card border border-border text-foreground font-medium text-xs sm:text-sm hover:bg-muted/70 transition-all shadow-sm"
            >
              <Stethoscope className="w-4 h-4 text-primary" />
              <span>Clinical Desk</span>
            </Link>
          </div>
        </div>
      </div>
      {isError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-xs text-destructive">
          Unable to load today&apos;s queue. Please refresh the page.
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3.5 sm:p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-muted-foreground font-medium truncate">Patients Completed</p>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-0.5 sm:mt-1">{completedCount}</h3>
            <span className="text-[10px] sm:text-[11px] text-emerald-600 font-medium">Today&apos;s Shift</span>
          </div>
          <div className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <FileCheck className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        <div className="p-3.5 sm:p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-muted-foreground font-medium truncate">Waiting in Queue</p>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-0.5 sm:mt-1">{waitingPatients.length}</h3>
            <span className="text-[10px] sm:text-[11px] text-primary font-medium truncate block">
              {inConsultationPatients.length > 0
                ? `${inConsultationPatients.length} in consultation`
                : `${queue.length} scheduled today`}
            </span>
          </div>
          <div className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Users className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        <div className="p-3.5 sm:p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-muted-foreground font-medium truncate">Emergency Triage</p>
            <h3 className="text-xl sm:text-2xl font-bold text-rose-600 mt-0.5 sm:mt-1">{emergencyCount}</h3>
            <span className="text-[10px] sm:text-[11px] text-rose-500 font-medium">High priority</span>
          </div>
          <div className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        <div className="p-3.5 sm:p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-muted-foreground font-medium truncate">Scheduled Visits</p>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mt-0.5 sm:mt-1">{queue.length}</h3>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium truncate block">
              {roomLabel || 'Room not assigned'}
            </span>
          </div>
          <div className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Active Consultation & Live Waiting Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Active Patient Card (Left 1 col) */}
        <div className="lg:col-span-1 rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-primary animate-pulse" /> Active Consultation
              </span>
              {currentPatient && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                  {currentPatient.ticketNumber}
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-14 rounded-2xl bg-muted" />
                <div className="h-16 rounded-2xl bg-muted" />
              </div>
            ) : currentPatient ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {currentPatient.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentPatient.avatarUrl}
                      alt={currentPatient.patientName}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-primary/20"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center ring-2 ring-primary/20">
                      <Users className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-base text-foreground">{currentPatient.patientName}</h3>
                    <p className="text-xs text-muted-foreground">
                      {currentPatient.patientGender}, {currentPatient.patientAge} yrs
                      {currentPatient.bloodType ? ` • Blood: ${currentPatient.bloodType}` : ''}
                    </p>
                    <p className="text-xs font-mono text-primary mt-0.5">{currentPatient.patientId}</p>
                  </div>
                </div>

                {currentPatient.chiefComplaint && (
                  <div className="p-3 rounded-2xl bg-muted/60 border border-border/80 text-xs">
                    <p className="font-semibold text-foreground mb-1">Chief Complaint:</p>
                    <p className="text-muted-foreground italic">&ldquo;{currentPatient.chiefComplaint}&rdquo;</p>
                  </div>
                )}

                {currentPatient.allergies.length > 0 && (
                  <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-400">
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>Allergies Recorded:</span>
                    </div>
                    {currentPatient.allergies.map((a) => (
                      <span
                        key={a.id}
                        className="inline-block mr-1.5 px-2 py-0.5 rounded bg-rose-500/20 font-medium text-[11px]"
                      >
                        {a.allergen} ({a.severity})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground mb-3">
                  <Users className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-foreground">No Active Patient</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click &ldquo;Call Next Patient&rdquo; to invite the next ticket to your consultation room.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <Link
              href={currentPatient ? `/doctor/consultation/${currentPatient.ticketId}` : '/doctor/consultation'}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
            >
              <span>Open Full Clinical Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Live Queue Table (Right 2 cols) */}
        <div className="lg:col-span-2 rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-border mb-4 gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">Live Waiting Queue</h2>
              <p className="text-xs text-muted-foreground">
                Today&apos;s appointments{departmentName ? ` at ${departmentName}` : ''}
              </p>
            </div>
            <Link
              href="/doctor/queue"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 shrink-0"
            >
              <span>View Full Queue</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="pb-3 font-semibold">Ticket</th>
                  <th className="pb-3 font-semibold">Patient</th>
                  <th className="pb-3 font-semibold">Priority</th>
                  <th className="pb-3 font-semibold">Check-in</th>
                  <th className="pb-3 font-semibold">Complaint</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {queueRows.map((patient) => (
                  <tr key={patient.ticketId} className="hover:bg-muted/40 transition-colors">
                    <td className="py-3 font-mono font-bold text-primary">
                      {patient.ticketNumber}
                      {patient.status === 'in_consultation' && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/15 text-emerald-700 border border-emerald-500/30">
                          Consulting
                        </span>
                      )}
                    </td>
                    <td className="py-3 font-medium text-foreground">{patient.patientName}</td>
                    <td className="py-3">
                      {patient.priority === 'emergency' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 border border-rose-500/20">
                          Emergency
                        </span>
                      )}
                      {patient.priority === 'priority' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 border border-amber-500/20">
                          Priority
                        </span>
                      )}
                      {patient.priority === 'scheduled' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-600 border border-blue-500/20">
                          Scheduled
                        </span>
                      )}
                      {patient.priority === 'walk_in' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                          Walk-in
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-muted-foreground">{patient.checkInTime}</td>
                    <td className="py-3 text-muted-foreground truncate max-w-[150px]">
                      {patient.chiefComplaint}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/doctor/consultation/${patient.ticketId}`}
                        className="px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground font-semibold text-[11px] transition-colors"
                      >
                        {patient.status === 'in_consultation' ? 'Continue' : 'Examine'}
                      </Link>
                    </td>
                  </tr>
                ))}
                {queueRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-muted-foreground">
                      {isLoading ? 'Loading queue...' : 'No patients waiting in queue today.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}