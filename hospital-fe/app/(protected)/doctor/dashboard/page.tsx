'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Clock,
  AlertTriangle,
  FileCheck,
  Stethoscope,
  ChevronRight,
  PhoneCall,
  Calendar,
  Activity,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { doctorService } from '@/features/doctor/services/doctorService';
import { QueuePatient, DoctorAppointment } from '@/features/doctor/types';

export default function DoctorDashboardPage() {
  const [queue, setQueue] = useState<QueuePatient[]>([]);
  const [currentPatient, setCurrentPatient] = useState<QueuePatient | null>(null);
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [callSuccessMsg, setCallSuccessMsg] = useState<string | null>(null);

  const loadData = () => {
    const q = doctorService.getQueue();
    setQueue(q);
    setCurrentPatient(doctorService.getCurrentPatient());
    setAppointments(doctorService.getAppointments());
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleCallNext = () => {
    const nextPatient = doctorService.callNextPatient();
    loadData();
    if (nextPatient) {
      setCallSuccessMsg(`Calling Ticket ${nextPatient.ticketNumber} (${nextPatient.patientName}) to Room 302`);
      setTimeout(() => setCallSuccessMsg(null), 5000);
    }
  };

  const waitingPatients = queue.filter((p) => p.status === 'waiting');
  const emergencyCount = waitingPatients.filter((p) => p.priority === 'emergency').length;
  const completedCount = queue.filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Hero */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-primary/15 via-primary/5 to-card border border-primary/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cardiology & Internal Medicine Clinic</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Welcome back, Dr. Alexander Hayes
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-xl">
              You have <span className="text-foreground font-semibold">{waitingPatients.length} patients</span> waiting in queue.
              {emergencyCount > 0 && (
                <span className="text-rose-600 font-semibold ml-1">
                  ({emergencyCount} emergency triage cases require immediate attention)
                </span>
              )}
            </p>
          </div>

          {/* Quick Action Button */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCallNext}
              disabled={waitingPatients.length === 0}
              className="flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PhoneCall className="w-4 h-4 animate-bounce" />
              <span>Call Next Patient</span>
            </button>
            <Link
              href="/doctor/consultation"
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-card border border-border text-foreground font-medium text-sm hover:bg-muted/70 transition-all shadow-sm"
            >
              <Stethoscope className="w-4 h-4 text-primary" />
              <span>Clinical Desk</span>
            </Link>
          </div>
        </div>

        {/* Live Call Feedback Banner */}
        {callSuccessMsg && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{callSuccessMsg}</span>
          </div>
        )}
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Patients Completed</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">{completedCount}</h3>
            <span className="text-[11px] text-emerald-600 font-medium">Today's Shift</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Waiting in Queue</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">{waitingPatients.length}</h3>
            <span className="text-[11px] text-primary font-medium">Avg wait: 12 mins</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Emergency Triage</p>
            <h3 className="text-2xl font-bold text-rose-600 mt-1">{emergencyCount}</h3>
            <span className="text-[11px] text-rose-500 font-medium">High priority</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Scheduled Appointments</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">{appointments.length}</h3>
            <span className="text-[11px] text-muted-foreground font-medium">Floor 3 - Room 302</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Active Consultation & Live Waiting Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Patient Card (Left 1 col) */}
        <div className="lg:col-span-1 rounded-3xl bg-card border border-border p-6 shadow-sm flex flex-col justify-between">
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

            {currentPatient ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={currentPatient.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                    alt={currentPatient.patientName}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-primary/20"
                  />
                  <div>
                    <h3 className="font-bold text-base text-foreground">{currentPatient.patientName}</h3>
                    <p className="text-xs text-muted-foreground">
                      {currentPatient.patientGender}, {currentPatient.patientAge} yrs • Blood: {currentPatient.bloodType || 'O+'}
                    </p>
                    <p className="text-xs font-mono text-primary mt-0.5">{currentPatient.patientId}</p>
                  </div>
                </div>

                {/* Chief Complaint */}
                <div className="p-3 rounded-2xl bg-muted/60 border border-border/80 text-xs">
                  <p className="font-semibold text-foreground mb-1">Chief Complaint:</p>
                  <p className="text-muted-foreground italic">"{currentPatient.chiefComplaint}"</p>
                </div>

                {/* Allergies Alert */}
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
                  Click "Call Next Patient" to invite the next ticket to your consultation room.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <Link
              href="/doctor/consultation"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
            >
              <span>Open Full Clinical Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Live Queue Table (Right 2 cols) */}
        <div className="lg:col-span-2 rounded-3xl bg-card border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
            <div>
              <h2 className="text-base font-bold text-foreground">Live Waiting Queue</h2>
              <p className="text-xs text-muted-foreground">Patients currently checked-in at Room 302</p>
            </div>
            <Link
              href="/doctor/queue"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>View Full Queue</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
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
                {waitingPatients.slice(0, 5).map((patient) => (
                  <tr key={patient.ticketId} className="hover:bg-muted/40 transition-colors">
                    <td className="py-3 font-mono font-bold text-primary">{patient.ticketNumber}</td>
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
                        Examine
                      </Link>
                    </td>
                  </tr>
                ))}
                {waitingPatients.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-muted-foreground">
                      No patients waiting in queue.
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
