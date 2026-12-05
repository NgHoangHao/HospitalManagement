'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Stethoscope,
  Search,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { useDoctorVisits } from '@/features/doctor/hooks/useDoctorData';
import { DoctorQueueItem } from '@/features/doctor/services/doctorQueueService';

const STATUS_TABS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'BOOKED', label: 'Booked' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CLOSED', label: 'Closed' },
];

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN');
}

function formatTime(value: string | null): string {
  if (!value) return '--:--';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '--:--'
    : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function patientAge(item: DoctorQueueItem): number | null {
  if (!item.patientDateOfBirth) return null;
  const born = new Date(item.patientDateOfBirth);
  if (Number.isNaN(born.getTime())) return null;
  return Math.max(0, Math.floor((Date.now() - born.getTime()) / (365.25 * 24 * 60 * 60 * 1000)));
}

function statusBadge(status: string) {
  switch (status) {
    case 'BOOKED':
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
          Booked
        </span>
      );
    case 'COMPLETED':
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
          Completed
        </span>
      );
    case 'CLOSED':
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-muted text-muted-foreground border border-border">
          Closed
        </span>
      );
    default:
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-muted text-muted-foreground border border-border">
          {status}
        </span>
      );
  }
}

export default function DoctorAppointmentsPage() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: appointments = [], isLoading, isError, refetch, isFetching } = useDoctorVisits();
  const filteredAppointments = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchesStatus =
        filterStatus === 'all' || apt.status.toUpperCase() === filterStatus.toUpperCase();
      if (!matchesStatus) return false;
      if (!needle) return true;
      return (
        (apt.patientName ?? '').toLowerCase().includes(needle) ||
        (apt.reason ?? '').toLowerCase().includes(needle) ||
        (apt.patientPhone ?? '').includes(needle)
      );
    });
  }, [appointments, filterStatus, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <CalendarIcon className="w-7 h-7 text-primary" />
            Doctor Appointments Schedule
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage scheduled patient consultations, follow-ups, and clinic bookings.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/60 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={isFetching ? 'w-3.5 h-3.5 animate-spin' : 'w-3.5 h-3.5'} />
          Refresh
        </button>
      </div>

      {/* Main List Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-6">
        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5 p-1 bg-muted rounded-2xl border border-border overflow-x-auto text-xs font-medium">
            {STATUS_TABS.map((st) => (
              <button
                key={st.value}
                onClick={() => setFilterStatus(st.value)}
                className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap shrink-0 transition-all ${
                  filterStatus === st.value
                    ? 'bg-background text-foreground shadow-sm font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search appointments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-background border border-border text-foreground focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {isError && (
          <div className="flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
            <AlertTriangle className="w-4 h-4" />
            Could not load your appointments. Try refreshing.
          </div>
        )}

        {/* Appointments List */}
        <div className="space-y-3">
          {isLoading && appointments.length === 0 && (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 rounded-2xl bg-muted/50 animate-pulse" />
              ))}
            </div>
          )}

          {filteredAppointments.map((apt) => {
            const age = patientAge(apt);
            return (
              <div
                key={apt.appointmentId}
                className="p-4 sm:p-5 rounded-2xl bg-muted/30 border border-border hover:border-primary/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex flex-col items-center justify-center font-mono">
                    <Clock className="w-4 h-4 mb-0.5" />
                    <span className="text-[10px] font-bold">
                      {apt.queueNumber != null ? `#${apt.queueNumber}` : 'Slot'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-foreground text-sm">
                        {apt.patientName ?? 'Unknown patient'}
                      </h3>
                      {apt.priority === 'EMERGENCY' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 font-bold">
                          Emergency
                        </span>
                      )}
                      {apt.departmentName && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-primary/10 text-primary font-bold">
                          {apt.departmentName}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {apt.patientGender === 'MALE' ? 'Male' : apt.patientGender === 'FEMALE' ? 'Female' : 'Other'}
                      {age != null ? `, ${age} yrs` : ''} •{' '}
                      <span className="font-medium text-foreground">{formatTime(apt.startTime)}</span> (
                      {formatDate(apt.startTime)})
                      {apt.roomName ? ` • ${apt.roomName}` : ''}
                    </p>
                    {apt.reason && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Reason: <span className="text-foreground font-medium">&ldquo;{apt.reason}&rdquo;</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 w-full md:w-auto">
                  {statusBadge(apt.status)}
                  {apt.status === 'BOOKED' && (
                    <Link
                      href={`/doctor/consultation/${apt.appointmentId}`}
                      className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors flex items-center gap-1"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Call In</span>
                    </Link>
                  )}
                  {apt.medicalRecordId && (
                    <Link
                      href={`/doctor/medical-records/${apt.medicalRecordId}`}
                      className="px-3 py-1.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted/60 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Record</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {!isLoading && filteredAppointments.length === 0 && (
            <div className="text-center py-10 text-xs text-muted-foreground">
              No appointments found for the selected criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
