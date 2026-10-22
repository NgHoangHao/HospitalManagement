'use client';

import React from 'react';
import {
  Clock,
  MapPin,
  Building2,
  Stethoscope,
  Flame,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
} from 'lucide-react';
import { DoctorScheduleResponse } from '@/features/doctor/types';

interface DoctorScheduleShiftCardProps {
  schedule: DoctorScheduleResponse;
  onClick: (schedule: DoctorScheduleResponse) => void;
  compact?: boolean;
}

export const DoctorScheduleShiftCard: React.FC<DoctorScheduleShiftCardProps> = ({
  schedule,
  onClick,
  compact = false,
}) => {
  const isRoomAssigned = schedule.assignmentType === 'ROOM_ASSIGNED';
  const isHospitalDuty = schedule.assignmentType === 'HOSPITAL_DUTY';

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeStr;
  };

  const getStatusBadge = (status: DoctorScheduleResponse['status']) => {
    switch (status) {
      case 'PUBLISHED':
        return {
          label: 'Đã công bố',
          className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          icon: CheckCircle2,
        };
      case 'GENERATED':
        return {
          label: 'Hệ thống',
          className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
          icon: Sparkles,
        };
      case 'MANUAL':
        return {
          label: 'Thủ công',
          className: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
          icon: Layers,
        };
      case 'CANCELLED':
        return {
          label: 'Đã hủy',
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
    ? `${Math.floor(schedule.workingMinutes / 60)}h${
        schedule.workingMinutes % 60 ? ` ${schedule.workingMinutes % 60}m` : ''
      }`
    : null;

  return (
    <div
      onClick={() => onClick(schedule)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick(schedule);
        }
      }}
      className={`group relative text-left rounded-2xl p-3.5 sm:p-4 border transition-all duration-200 cursor-pointer select-none ${
        isHospitalDuty
          ? 'bg-gradient-to-br from-indigo-50/70 to-card dark:from-indigo-950/20 dark:to-card border-indigo-200/70 dark:border-indigo-800/40 hover:border-indigo-400 hover:shadow-md hover:shadow-indigo-500/10'
          : 'bg-gradient-to-br from-teal-50/70 to-card dark:from-teal-950/20 dark:to-card border-teal-200/70 dark:border-teal-800/40 hover:border-primary hover:shadow-md hover:shadow-primary/10'
      }`}
    >
      {/* Top Header: Shift Name, Code, Badges */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-lg border flex items-center gap-1 ${
              isHospitalDuty
                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                : 'bg-primary/15 text-primary border-primary/30'
            }`}
          >
            {isHospitalDuty ? (
              <Building2 className="w-3 h-3" />
            ) : (
              <Stethoscope className="w-3 h-3" />
            )}
            {schedule.shiftName || 'Ca làm việc'}
          </span>

          {schedule.shiftCode && (
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
              {schedule.shiftCode}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {schedule.overtime && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-0.5">
              <Flame className="w-2.5 h-2.5 animate-pulse" />
              OT
            </span>
          )}

          <span
            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border flex items-center gap-1 ${statusConfig.className}`}
          >
            <StatusIcon className="w-2.5 h-2.5" />
            {statusConfig.label}
          </span>
        </div>
      </div>

      {/* Time & Duration */}
      <div className="flex items-center justify-between text-xs font-medium text-foreground mb-2">
        <div className="flex items-center gap-1.5 text-foreground/90">
          <Clock
            className={`w-3.5 h-3.5 ${
              isHospitalDuty ? 'text-indigo-500' : 'text-primary'
            }`}
          />
          <span className="font-semibold tracking-tight">
            {formatTime(schedule.shiftStartTime)} - {formatTime(schedule.shiftEndTime)}
          </span>
        </div>

        {durationHours && (
          <span className="text-[11px] text-muted-foreground font-mono">
            {durationHours}
          </span>
        )}
      </div>

      {/* Location / Department Info */}
      <div className="space-y-1 text-xs text-muted-foreground pt-1.5 border-t border-border/50">
        {schedule.departmentName && (
          <div className="flex items-center gap-1.5 truncate">
            <Building2 className="w-3 h-3 text-muted-foreground shrink-0" />
            <span className="truncate font-medium">{schedule.departmentName}</span>
          </div>
        )}

        {isRoomAssigned && (schedule.roomNumber || schedule.roomName) && (
          <div className="flex items-center gap-1.5 text-foreground/80 truncate">
            <MapPin className="w-3 h-3 text-primary shrink-0" />
            <span className="truncate font-medium text-[11px]">
              {schedule.roomNumber ? `P.${schedule.roomNumber}` : ''}
              {schedule.roomName ? ` - ${schedule.roomName}` : ''}
            </span>
          </div>
        )}

        {isHospitalDuty && (
          <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 truncate text-[11px] font-medium">
            <Building2 className="w-3 h-3 shrink-0" />
            <span className="truncate">Nhiệm vụ trực nội viện</span>
          </div>
        )}
      </div>

      {/* Subtle hover indicator */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-b-2xl" />
    </div>
  );
};
