'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Stethoscope,
  ArrowRight,
  PhoneCall,
  Clock,
} from 'lucide-react';
import { useDoctorQueue, useDoctorMe } from '@/features/doctor/hooks/useDoctorData';

export default function DoctorConsultationIndexPage() {
  const { data: queue = [], isLoading } = useDoctorQueue();
  const { data: me } = useDoctorMe();

  // Every patient who already has a DRAFT medical record and is still active (e.g. awaiting service results)
  const activePatients = useMemo(
    () => queue.filter((p) => p.status === 'in_consultation'),
    [queue]
  );

  const waitingPatients = useMemo(
    () => queue.filter((p) => p.status === 'waiting'),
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
            Mở lại bệnh nhân đang khám / chờ kết quả dịch vụ hoặc gọi bệnh nhân tiếp theo trong hàng đợi hôm nay.
          </p>
        </div>
      </div>

      {/* All Active / Awaiting Service Result Consultations */}
      {activePatients.length > 0 ? (
        <div className="rounded-3xl bg-card border border-emerald-500/30 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                ● Đang khám / Chờ kết quả dịch vụ ({activePatients.length})
                {roomLabel ? ` – ${roomLabel}` : ''}
              </span>
              <p className="text-xs text-muted-foreground mt-0.5">
                Khi bệnh nhân làm xong dịch vụ quay lại, bấm <strong>Tiếp tục khám</strong> để đánh dấu hoàn thành dịch vụ và ký bệnh án.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activePatients.map((patient) => (
              <div
                key={patient.ticketId}
                className="rounded-2xl bg-emerald-500/5 border border-emerald-500/25 p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center font-bold text-sm ring-1 ring-emerald-500/30">
                    {patient.patientName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        {patient.ticketNumber}
                      </span>
                      {patient.recordCode && (
                        <span className="px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-700 border border-teal-500/30 text-[10px] font-mono font-bold">
                          {patient.recordCode}
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-foreground truncate mt-0.5">
                      {patient.patientName}
                    </h2>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      Giờ hẹn {patient.checkInTime}
                      {patient.chiefComplaint ? ` · ${patient.chiefComplaint}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    href={`/doctor/consultation/${patient.ticketId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-all"
                  >
                    <span>Tiếp tục khám</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-card border border-border p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            {isLoading ? 'Đang tải hàng đợi...' : 'Chưa có ca nào đang khám dở'}
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            Chọn bệnh nhân đang chờ bên dưới hoặc vào Live Queue Controller để gọi lượt khám tiếp theo.
          </p>
          <div className="mt-4">
            <Link
              href="/doctor/queue"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-md shadow-primary/20 hover:bg-primary/90 transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Mở Live Queue</span>
            </Link>
          </div>
        </div>
      )}

      {/* Waiting List for Quick Access */}
      <div className="rounded-3xl bg-card border border-border p-6 shadow-sm">
        <h3 className="text-base font-bold text-foreground mb-4">
          Danh sách chờ khám ({waitingPatients.length})
        </h3>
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
                  Bắt đầu khám
                </Link>
              </div>
            </div>
          ))}
          {waitingPatients.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
              {isLoading ? 'Đang tải hàng đợi...' : 'Không còn bệnh nhân nào đang chờ.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
