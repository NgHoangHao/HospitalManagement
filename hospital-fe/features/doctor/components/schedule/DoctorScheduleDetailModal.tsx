
'use client';

import React from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Building2,
  Stethoscope,
  Flame,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ShieldCheck,
  FileText,
  BadgeInfo,
} from 'lucide-react';
import { DoctorScheduleResponse } from '@/features/doctor/types';

interface DoctorScheduleDetailModalProps {
  schedule: DoctorScheduleResponse | null;
  onClose: () => void;
}

export const DoctorScheduleDetailModal: React.FC<DoctorScheduleDetailModalProps> = ({
  schedule,
  onClose,
}) => {
  if (!schedule) return null;

  const isRoomAssigned = schedule.assignmentType === 'ROOM_ASSIGNED';
  const isHospitalDuty = schedule.assignmentType === 'HOSPITAL_DUTY';

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeStr;
  };

  const formatDateVietnamese = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      const days = [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ];
      const dayName = days[date.getDay()];
      return `${dayName}, ${month.toString().padStart(2, '0')}/${day
        .toString()
        .padStart(2, '0')}/${year}`;
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: DoctorScheduleResponse['status']) => {
    switch (status) {
      case 'PUBLISHED':
        return {
          label: 'Officially Published',
          className:
            'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          icon: CheckCircle2,
        };
      case 'GENERATED':
        return {
          label: 'Auto-Generated Schedule',
          className:
            'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
          icon: Sparkles,
        };
      case 'MANUAL':
        return {
          label: 'Manually Assigned',
          className:
            'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
          icon: Layers,
        };
      case 'CANCELLED':
        return {
          label: 'Shift Cancelled',
          className: 'bg-destructive/10 text-destructive border-destructive/20',
          icon: AlertCircle,
        };
      default:
        return {
          label: status,
          className: 'bg-muted text-muted-foreground border-border',
          icon: CheckCircle2,
        };
    }
  };

  const statusConfig = getStatusBadge(schedule.status);
  const StatusIcon = statusConfig.icon;

  const durationHours = schedule.workingMinutes
    ? `${Math.floor(schedule.workingMinutes / 60)} hours${
        schedule.workingMinutes % 60
          ? ` ${schedule.workingMinutes % 60} minutes`
          : ''
      }`
    : 'Not specified';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-card border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative p-6 pb-5 border-b border-border bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md ${
                isHospitalDuty
                  ? 'bg-indigo-600 text-white shadow-indigo-500/20'
                  : 'bg-primary text-white shadow-primary/20'
              }`}
            >
              {isHospitalDuty ? (
                <Building2 className="w-6 h-6" />
              ) : (
                <Stethoscope className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-foreground">
                  {schedule.shiftName || 'Work Shift Details'}
                </h3>
                {schedule.shiftCode && (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                    {schedule.shiftCode}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                {formatDateVietnamese(schedule.workDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Status and Assignment Type */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${statusConfig.className}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig.label}
            </span>

            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
                isHospitalDuty
                  ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
                  : 'bg-primary/10 text-primary border-primary/25'
              }`}
            >
              <BadgeInfo className="w-3.5 h-3.5" />
              {isHospitalDuty ? 'Hospital Duty' : 'Outpatient Consultation'}
            </span>

            {schedule.overtime && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 animate-pulse" />
                Overtime
              </span>
            )}
          </div>

          {/* Key Schedule Details */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-muted/40 border border-border">
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" /> Shift Hours
              </span>
              <p className="text-sm font-bold text-foreground">
                {formatTime(schedule.shiftStartTime)} -{' '}
                {formatTime(schedule.shiftEndTime)}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" /> Duration
              </span>
              <p className="text-sm font-bold text-foreground">
                {durationHours}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-primary" /> Department
              </span>
              <p className="text-sm font-bold text-foreground truncate">
                {schedule.departmentName || 'Not specified'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary" /> Work Location
              </span>
              <p className="text-sm font-bold text-foreground truncate">
                {isHospitalDuty
                  ? 'Inpatient / Emergency Department'
                  : schedule.roomNumber
                  ? `Room ${schedule.roomNumber} (${schedule.roomName || 'Consultation'})`
                  : 'No room assigned'}
              </p>
            </div>
          </div>

          {/* Shift Guidelines */}
          <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Shift Guidelines and Instructions
            </div>
            <ul className="text-xs text-muted-foreground space-y-1.5 pl-5 list-disc">
              <li>
                Arrive at the department or assigned room at least{' '}
                <strong>15 minutes</strong> before the shift to attend the handover
                briefing and receive shift updates.
              </li>
              <li>
                Check all medical equipment and ensure your doctor identification
                badge is ready before seeing patients.
              </li>
              {isHospitalDuty && (
                <li className="text-indigo-600 dark:text-indigo-400 font-medium">
                  Maintain 24/7 availability via the internal hospital phone system
                  to respond promptly to emergency consultations.
                </li>
              )}
              {schedule.overtime && (
                <li className="text-amber-600 dark:text-amber-400 font-medium">
                  This shift includes overtime (OT). Working hours will be
                  automatically recorded in the attendance and duty tracking system.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-muted/30 border-t border-border flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground font-mono truncate max-w-[200px]">
            ID: {schedule.scheduleId}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
