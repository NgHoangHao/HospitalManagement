'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  PhoneCall,
  Volume2,
  RefreshCw,
  UserX,
  ArrowRight,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Filter,
  Search,
  Radio,
  Share2,
} from 'lucide-react';
import { doctorQueueService } from '@/features/doctor/services/doctorQueueService';
import { QueuePatient, QueuePriority, TicketStatus } from '@/features/doctor/types';

export default function DoctorQueuePage() {
  const [queue, setQueue] = useState<QueuePatient[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'in_consultation' | 'waiting' | 'completed'>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCallMessage, setActiveCallMessage] = useState<string | null>(null);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // The queue is the appointment list of the logged-in doctor for today, ordered by queue number.
  const loadQueue = async () => {
    try {
      const items = await doctorQueueService.getMyQueueForUi();
      setQueue(items);
      setQueueError(null);
    } catch (error) {
      setQueueError(error instanceof Error ? error.message : 'Failed to load the queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadQueue();
    const interval = setInterval(() => {
      void loadQueue();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const currentServing = queue.find((p) => p.status === 'in_consultation');

  const handleCallPatient = (patient: QueuePatient) => {
    setActiveCallMessage(`Now Calling Ticket ${patient.ticketNumber}: ${patient.patientName} to Room 302`);
  };

  const handleRecall = () => {
    if (currentServing) {
      setActiveCallMessage(`Re-announcing Ticket ${currentServing.ticketNumber}: ${currentServing.patientName} to Room 302`);
    }
  };

  const handleMarkAbsent = (ticketId: string) => {
    void ticketId;
    setActiveCallMessage(`Ticket marked as absent.`);
  };

  const handleNextInLine = () => {
    const next = queue.find((p) => p.status === 'waiting');
    if (next) {
      setActiveCallMessage(`Now Calling Ticket ${next.ticketNumber}: ${next.patientName} to Room 302`);
    }
  };

  const consultingCount = queue.filter((p) => p.status === 'in_consultation').length;
  const waitingCount = queue.filter((p) => p.status === 'waiting').length;
  const completedCount = queue.filter((p) => p.status === 'completed').length;

  const filteredQueue = queue.filter((p) => {
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || p.priority === filterPriority;
    const matchesSearch =
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.recordCode ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Users className="w-7 h-7 text-primary" />
            Live Queue Controller
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time patient triage, room calling, and queue flow management for Room 302.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadQueue}
            className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="Refresh Queue"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextInLine}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call Next</span>
          </button>
        </div>
      </div>

      {/* LED Room Display Simulator */}
      <div className="rounded-3xl bg-slate-950 text-white p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <Radio className="w-48 h-48 text-emerald-500" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-400 uppercase mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" />
              CLINICAL ROOM 302 • LIVE CALLING SCREEN
            </div>

            {currentServing ? (
              <div className="space-y-1">
                <div className="text-4xl sm:text-6xl font-black font-mono tracking-wider text-amber-400">
                  {currentServing.ticketNumber}
                </div>
                <div className="text-lg sm:text-xl font-bold text-slate-100 flex items-center gap-2">
                  <span>{currentServing.patientName}</span>
                  <span className="text-xs font-normal text-slate-400">({currentServing.patientGender}, {currentServing.patientAge} yrs)</span>
                </div>
              </div>
            ) : (
              <div className="text-2xl font-bold text-slate-400 font-mono py-2">
                -- WAITING FOR NEXT PATIENT --
              </div>
            )}
          </div>

          {/* LED Controls */}
          {currentServing && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleRecall}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
              >
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span>Repeat Call (Chime)</span>
              </button>
              <Link
                href={`/doctor/consultation/${currentServing.ticketId}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/40 transition-all"
              >
                <span>Enter Clinical Desk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>

        {activeCallMessage && (
          <div className="mt-4 pt-3 border-t border-slate-800 text-xs font-mono text-emerald-400 flex items-center gap-2">
            <Volume2 className="w-3.5 h-3.5 animate-bounce" />
            <span>{activeCallMessage}</span>
          </div>
        )}
      </div>

      {/* Queue Management Card */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
        {/* Search & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-muted rounded-2xl border border-border overflow-x-auto text-xs font-medium">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                filterStatus === 'all' ? 'bg-background text-foreground shadow-sm font-bold' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Tất cả ({queue.length})
            </button>
            <button
              onClick={() => setFilterStatus('in_consultation')}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                filterStatus === 'in_consultation' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Đang khám / Chờ KQ ({consultingCount})
            </button>
            <button
              onClick={() => setFilterStatus('waiting')}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                filterStatus === 'waiting' ? 'bg-amber-500 text-white shadow-sm font-bold' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Chờ khám ({waitingCount})
            </button>
            <button
              onClick={() => setFilterStatus('completed')}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                filterStatus === 'completed' ? 'bg-slate-600 text-white shadow-sm font-bold' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Đã khám xong ({completedCount})
            </button>
          </div>

          {/* Priority Select + Search bar */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">Mọi mức ưu tiên</option>
              <option value="emergency">Emergency</option>
              <option value="priority">Priority</option>
              <option value="scheduled">Scheduled</option>
            </select>
            <div className="relative min-w-[220px] flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm tên, số thứ tự, mã hồ sơ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground"
              />
            </div>
          </div>
        </div>

        {queueError && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs font-semibold text-destructive">
            {queueError}
          </div>
        )}

        {!loading && !queueError && queue.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border px-5 py-10 text-center">
            <p className="text-sm font-semibold text-foreground">No appointments for today</p>
            <p className="text-xs text-muted-foreground">
              Patients booked for you today will appear here in queue-number order.
            </p>
          </div>
        )}

        {/* Patients Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="pb-3 font-semibold">Ticket #</th>
                <th className="pb-3 font-semibold">Patient Information</th>
                <th className="pb-3 font-semibold">Triage Priority</th>
                <th className="pb-3 font-semibold">Check-in Time</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Chief Complaint & Allergies</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredQueue.map((patient) => {
                const isCurrent = patient.status === 'in_consultation';
                return (
                  <tr
                    key={patient.ticketId}
                    className={`transition-colors ${
                      isCurrent ? 'bg-primary/5 font-medium' : 'hover:bg-muted/40'
                    }`}
                  >
                    <td className="py-4">
                      <div className="font-mono font-bold text-sm text-primary">
                        {patient.ticketNumber}
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">{patient.ticketId}</div>
                    </td>

                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={patient.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                          alt={patient.patientName}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-border"
                        />
                        <div>
                          <p className="font-bold text-foreground text-xs">{patient.patientName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {patient.patientGender}, {patient.patientAge} yrs • {patient.patientPhone}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4">
                      {patient.priority === 'emergency' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 border border-rose-500/30 inline-flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" /> Emergency
                        </span>
                      )}
                      {patient.priority === 'priority' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 border border-amber-500/30">
                          Priority
                        </span>
                      )}
                      {patient.priority === 'scheduled' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-600 border border-blue-500/30">
                          Scheduled
                        </span>
                      )}
                      {patient.priority === 'walk_in' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                          Walk-in
                        </span>
                      )}
                    </td>

                    <td className="py-4 text-muted-foreground font-mono">{patient.checkInTime}</td>

                    <td className="py-4">
                      {patient.status === 'in_consultation' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 border border-emerald-500/30 inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                          Consulting
                        </span>
                      )}
                      {patient.status === 'waiting' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 border border-amber-500/20">
                          Waiting
                        </span>
                      )}
                      {patient.status === 'completed' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                          Completed
                        </span>
                      )}
                      {patient.status === 'absent' && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                          Absent
                        </span>
                      )}
                    </td>

                    <td className="py-4 max-w-[200px]">
                      <p className="text-muted-foreground truncate">{patient.chiefComplaint}</p>
                      {patient.allergies.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {patient.allergies.map((a) => (
                            <span key={a.id} className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-600 font-semibold">
                              ⚠️ {a.allergen}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {patient.status === 'waiting' && (
                          <button
                            onClick={() => handleCallPatient(patient)}
                            className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-sm transition-all flex items-center gap-1.5"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </button>
                        )}
                        {(patient.status === 'waiting' || patient.status === 'in_consultation') && (
                          <Link
                            href={`/doctor/consultation/${patient.ticketId}`}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-all flex items-center gap-1.5"
                          >
                            <span>{patient.status === 'waiting' ? 'Open' : 'Open Desk'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {patient.recordCode && (
                          <span
                            title="A medical record already exists for this visit"
                            className="px-2 py-1 rounded-lg bg-teal-500/10 text-teal-700 border border-teal-500/30 text-[10px] font-bold"
                          >
                            {patient.recordCode}
                          </span>
                        )}
                        {patient.status === 'waiting' && (
                          <button
                            onClick={() => handleMarkAbsent(patient.ticketId)}
                            className="p-1.5 rounded-xl border border-border text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
                            title="Mark Absent"
                          >
                            <UserX className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
