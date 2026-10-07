'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  CheckCircle2,
  XCircle,
  Stethoscope,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { doctorService } from '@/features/doctor/services/doctorService';
import { DoctorAppointment } from '@/features/doctor/types';

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAppointments = () => {
    setAppointments(doctorService.getAppointments());
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleUpdateStatus = (id: string, status: DoctorAppointment['status']) => {
    const updated = doctorService.updateAppointmentStatus(id, status);
    setAppointments(updated);
  };

  const filteredAppointments = appointments.filter((apt) => {
    const matchesStatus = filterStatus === 'all' || apt.status === filterStatus;
    const matchesSearch =
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.patientPhone.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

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
            Manage scheduled patient consultations, follow-ups, and clinic bookings for Room 302.
          </p>
        </div>
      </div>

      {/* Main List Card */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 p-1 bg-muted rounded-2xl border border-border overflow-x-auto text-xs font-medium">
            {['all', 'confirmed', 'arrived', 'in_consultation', 'completed'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3.5 py-1.5 rounded-xl capitalize transition-all ${
                  filterStatus === st
                    ? 'bg-background text-foreground shadow-sm font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px]">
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

        {/* Appointments List */}
        <div className="space-y-3">
          {filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className="p-4 sm:p-5 rounded-2xl bg-muted/30 border border-border hover:border-primary/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex flex-col items-center justify-center font-mono">
                  <Clock className="w-4 h-4 mb-0.5" />
                  <span className="text-[10px] font-bold">Slot</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-foreground text-sm">{apt.patientName}</h3>
                    <span className="text-xs text-muted-foreground font-mono">({apt.patientId})</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-primary/10 text-primary font-bold">
                      {apt.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {apt.patientGender}, {apt.patientAge} yrs • <span className="font-medium text-foreground">{apt.timeSlot}</span> ({apt.date})
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Reason: <span className="text-foreground font-medium">"{apt.reason}"</span>
                  </p>
                </div>
              </div>

              {/* Status & Actions */}
              <div className="flex items-center gap-3 self-end md:self-center">
                {apt.status === 'confirmed' && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    Confirmed
                  </span>
                )}
                {apt.status === 'arrived' && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    Arrived at Clinic
                  </span>
                )}
                {apt.status === 'in_consultation' && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    In Consultation
                  </span>
                )}
                {apt.status === 'completed' && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-muted text-muted-foreground border border-border">
                    Completed
                  </span>
                )}

                {apt.status === 'confirmed' && (
                  <button
                    onClick={() => handleUpdateStatus(apt.id, 'arrived')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
                  >
                    Check-in
                  </button>
                )}

                {apt.status === 'arrived' && (
                  <Link
                    href="/doctor/consultation"
                    className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors flex items-center gap-1"
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>Call In</span>
                  </Link>
                )}
              </div>
            </div>
          ))}

          {filteredAppointments.length === 0 && (
            <div className="text-center py-10 text-xs text-muted-foreground">
              No appointments found for the selected criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
