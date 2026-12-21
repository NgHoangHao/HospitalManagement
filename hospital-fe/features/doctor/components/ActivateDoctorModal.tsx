"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  Loader2,
  AlertCircle,
  Building2,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";
import { DoctorListItem, DoctorDetail } from "@/features/admin/types/doctor";
import { activateDoctor } from "@/features/admin/services/doctor.service";
import { AxiosError } from "axios";

export interface ActivateDoctorModalProps {
  isOpen: boolean;
  doctor: DoctorListItem | DoctorDetail | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ActivateDoctorModal({
  isOpen,
  doctor,
  onClose,
  onSuccess,
}: ActivateDoctorModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Reset state on open/close
  useEffect(() => {
    if (isOpen) {
      setApiError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !doctor) return null;

  const doctorName = doctor.name || (doctor as DoctorDetail).fullName || "(Unnamed)";
  const doctorDepartment =
    doctor.department || (doctor as DoctorDetail).departmentName || "Unassigned";
  const doctorSpecialty = doctor.specialty || "(No specialty)";
  const doctorId = doctor.id || (doctor as DoctorDetail).doctorId || "";

  const handleConfirm = async () => {
    if (!doctorId) return;

    setIsSubmitting(true);
    setApiError(null);

    try {
      await activateDoctor(doctorId);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      const status = axiosErr?.response?.status;
      const serverMsg = axiosErr?.response?.data?.message || "";

      if (status === 404) {
        setApiError("Doctor not found in the system (Error 404).");
      } else if (status === 403) {
        setApiError("You do not have administrator (ADMIN) permission to reactivate this doctor.");
      } else if (status === 401) {
        setApiError("Your session has expired. Please sign in again.");
      } else if (status === 400) {
        setApiError(serverMsg || "Invalid doctor identifier (Error 400).");
      } else {
        setApiError(serverMsg || axiosErr?.message || "Unable to connect to server. Please try again later.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div
        className="w-full max-w-lg flex flex-col rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activate-doctor-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="activate-doctor-title"
                className="text-base sm:text-lg font-bold text-foreground"
              >
                Reactivate Doctor?
              </h2>
              <p className="text-xs text-muted-foreground">
                Confirm reactivating this doctor&apos;s account
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Global API Error Alert */}
          {apiError && (
            <div className="p-3.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <div className="flex-1 font-medium leading-relaxed">{apiError}</div>
            </div>
          )}

          {/* Doctor Info Card */}
          <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">{doctorName}</h3>
              <span className="font-mono text-[11px] text-muted-foreground">#{doctorId.slice(0, 8)}...</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                <span>{doctorDepartment}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <Stethoscope className="h-3.5 w-3.5 text-primary" />
                <span>{doctorSpecialty}</span>
              </div>
            </div>
          </div>

          {/* Explanation Text & Bullet Points */}
          <div className="space-y-2 text-xs text-muted-foreground leading-relaxed">
            <p className="text-foreground font-medium">
              Are you sure you want to reactivate{" "}
              <strong className="text-foreground">{doctorName}</strong>&apos;s account?
            </p>

            <ul className="space-y-1.5 list-disc list-inside pl-1 text-[11px]">
              <li>
                The doctor will <strong className="text-foreground">be able to sign in again</strong> with their account credentials.
              </li>
              <li>
                The doctor will <strong className="text-foreground">be eligible for automated shift scheduling</strong> going forward.
              </li>
              <li>
                Account status will switch to <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">Available (Active)</strong>.
              </li>
            </ul>

            <p className="text-[11px] italic text-muted-foreground pt-1">
              You can proceed or cancel this action.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                <span>Reactivate</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
