"use client";

import React, { useState } from "react";
import { DoctorDetail } from "@/features/department-manager/types/doctor";
import { Edit3, Share2, Check, MapPin, Phone, Mail, Calendar, UserCheck, DoorOpen } from "lucide-react";

interface DoctorAboutCardProps {
  doctor: DoctorDetail;
}

export function DoctorAboutCard({ doctor }: DoctorAboutCardProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base text-foreground tracking-tight">About Doctor</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert(`Edit bio action for ${doctor.name}`)}
            className="p-2 rounded-xl border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            aria-label="Edit Doctor Profile"
            title="Edit Profile"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            onClick={handleShare}
            className="p-2 rounded-xl border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer relative"
            aria-label="Share Doctor Profile"
            title="Share Profile"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Bio */}
      <p className="text-xs text-muted-foreground leading-relaxed">{doctor.bio}</p>

      {/* Contact & Metadata Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-border/50">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            <DoorOpen className="h-3.5 w-3.5 text-primary" />
            <span>Room Number</span>
          </div>
          <p className="text-xs font-semibold text-foreground truncate">{doctor.roomNumber}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            <Phone className="h-3.5 w-3.5 text-primary" />
            <span>Phone Number</span>
          </div>
          <p className="text-xs font-semibold text-foreground truncate">{doctor.phone}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            <Mail className="h-3.5 w-3.5 text-primary" />
            <span>Email</span>
          </div>
          <p className="text-xs font-semibold text-foreground break-all">{doctor.email}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            <span>Date of Birth</span>
          </div>
          <p className="text-xs font-semibold text-foreground truncate">{doctor.dob}</p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            <UserCheck className="h-3.5 w-3.5 text-primary" />
            <span>Emergency Contact</span>
          </div>
          <p className="text-xs font-semibold text-foreground truncate">{doctor.emergencyContact}</p>
        </div>

        <div className="space-y-1 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            <span>Address</span>
          </div>
          <p className="text-xs font-semibold text-foreground line-clamp-2">{doctor.address}</p>
        </div>
      </div>

      {copied && (
        <div className="text-[11px] text-emerald-600 font-semibold text-right">
          Link copied to clipboard!
        </div>
      )}
    </div>
  );
}
