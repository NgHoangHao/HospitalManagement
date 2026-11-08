"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DoctorListItem } from "@/features/department-manager/types/doctor";
import {
  MoreHorizontal,
  MessageSquare,
  Share2,
  Calendar,
  Clock,
  Check,
  UserPlus,
  UserRoundX,
  UserCheck,
} from "lucide-react";

interface DoctorCardProps {
  doctor: DoctorListItem;
  onAssignPatient: (doctor: DoctorListItem) => void;
  onEdit?: (doctor: DoctorListItem) => void;
  onDeactivate?: (doctor: DoctorListItem) => void;
  onActivate?: (doctor: DoctorListItem) => void;
  /** Route prefix for the doctor detail page. */
  detailsBasePath: string;
}

export function DoctorCard({
  doctor,
  onAssignPatient,
  onEdit,
  onDeactivate,
  onActivate,
  detailsBasePath,
}: DoctorCardProps) {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  // A doctor can get a new avatar after an edit; retry the image then.
  useEffect(() => {
    setImgError(false);
  }, [doctor.avatar]);

  const isAvailable = doctor.status === "Available";
  const detailsHref = `${detailsBasePath}/${doctor.id}`;

  // Initials fallback
  const initials = doctor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const handleShare = async () => {
    const shareData = {
      title: doctor.name,
      text: `${doctor.name} - ${doctor.specialty} (${doctor.department})`,
      url: window.location.origin + detailsHref,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled or share failed, fallback to copy
        copyUrl();
      }
    } else {
      copyUrl();
    }
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(window.location.origin + detailsHref);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(doctor.id);
    setCopied(true);
    setMenuOpen(false);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative rounded-2xl border border-border bg-card p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Top Header: Status Badge & Overflow Menu */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isAvailable ? "bg-status-available" : "bg-status-unavailable"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isAvailable ? "bg-[#00BBA7]" : "bg-[#E05252]"
            }`}
          />
          <span>{doctor.status}</span>
        </span>

        {/* Overflow Menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            aria-label={`Actions for ${doctor.name}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-48 rounded-xl border border-border bg-card p-1.5 shadow-lg z-20 space-y-0.5">
              <Link
                href={detailsHref}
                className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium"
                onClick={() => setMenuOpen(false)}
              >
                View Profile
              </Link>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onEdit?.(doctor);
                }}
                className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium cursor-pointer"
              >
                Edit Details
              </button>
              <button
                onClick={handleCopyId}
                className="block w-full rounded-lg px-3 py-1.5 text-xs text-left text-foreground hover:bg-muted font-medium cursor-pointer"
              >
                Copy Doctor ID ({doctor.id.slice(0, 8)}...)
              </button>

              {isAvailable ? (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onDeactivate?.(doctor);
                  }}
                  className="flex items-center gap-2 w-full rounded-lg px-3 py-1.5 text-xs text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium cursor-pointer transition-colors pt-1.5 border-t border-border/50"
                >
                  <UserRoundX className="h-3.5 w-3.5" />
                  <span>Deactivate Doctor</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onActivate?.(doctor);
                  }}
                  className="flex items-center gap-2 w-full rounded-lg px-3 py-1.5 text-xs text-left text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 font-medium cursor-pointer transition-colors pt-1.5 border-t border-border/50"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Activate Doctor</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Avatar & Doctor Info */}
      <div className="flex flex-col items-center text-center space-y-3 mb-5">
        <Link
          href={detailsHref}
          className="relative h-20 w-20 rounded-full overflow-hidden bg-secondary flex items-center justify-center border-2 border-primary/20 group-hover:border-primary transition-colors"
        >
          {!imgError && doctor.avatar ? (
            <Image
              src={doctor.avatar}
              alt={doctor.name}
              fill
              unoptimized
              className="object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="text-xl font-bold text-primary">{initials}</span>
          )}
        </Link>

        <div>
          <Link
            href={detailsHref}
            className="font-bold text-base text-foreground hover:text-primary transition-colors line-clamp-1"
          >
            {doctor.name}
          </Link>
          <p className="text-xs text-muted-foreground mt-0.5">{doctor.department}</p>
        </div>

        {/* Schedule & Hours Info */}
        <div className="w-full bg-muted/40 rounded-xl p-2.5 space-y-1.5 text-xs text-muted-foreground text-left">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{doctor.workingDays}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{doctor.workingHours}</span>
          </div>
        </div>
      </div>

      {/* Bottom Actions Row */}
      <div className="flex items-center gap-2 pt-2 border-t border-border/40">
        <button
          onClick={() => alert(`Message feature opened for ${doctor.name}`)}
          className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer flex-1 flex justify-center items-center"
          aria-label={`Send message to ${doctor.name}`}
          title="Send Message"
        >
          <MessageSquare className="h-4 w-4" />
        </button>

        <button
          onClick={handleShare}
          className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer flex-1 flex justify-center items-center relative"
          aria-label={`Share ${doctor.name}'s profile`}
          title="Share Profile"
        >
          {shared ? (
            <Check className="h-4 w-4 text-emerald-600" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </button>

        <button
          onClick={() => onAssignPatient(doctor)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground hover:bg-primary hover:text-white transition-all duration-150 cursor-pointer flex-[2]"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Assign Patient</span>
        </button>
      </div>

      {/* Feedback Toast */}
      {copied && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 text-white text-[11px] px-3 py-1 shadow-md z-30">
          Copied Doctor ID!
        </div>
      )}
      {shared && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-emerald-700 text-white text-[11px] px-3 py-1 shadow-md z-30">
          Link copied to clipboard!
        </div>
      )}
    </div>
  );
}
