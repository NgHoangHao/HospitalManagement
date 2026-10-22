"use client";

import React, { useState } from "react";
import { X, UserPlus, Check } from "lucide-react";
import { DoctorListItem } from "@/features/department-manager/types/doctor";

interface AssignPatientModalProps {
  doctor: DoctorListItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AssignPatientModal({ doctor, isOpen, onClose }: AssignPatientModalProps) {
  const [patientName, setPatientName] = useState("");
  const [appointmentType, setAppointmentType] = useState("Consultation");
  const [assignedSuccess, setAssignedSuccess] = useState(false);

  if (!isOpen || !doctor) return null;

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;

    setAssignedSuccess(true);
    setTimeout(() => {
      setAssignedSuccess(false);
      setPatientName("");
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-patient-title"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2 font-bold text-base text-foreground" id="assign-patient-title">
            <UserPlus className="h-5 w-5 text-primary" />
            <span>Assign Patient to {doctor.name}</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {assignedSuccess ? (
          <div className="py-6 flex flex-col items-center text-center space-y-2">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Check className="h-6 w-6" />
            </div>
            <p className="font-bold text-foreground text-sm">Patient Assigned Successfully!</p>
            <p className="text-xs text-muted-foreground">
              {patientName} has been assigned to {doctor.name}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleAssign} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">Patient Name</label>
              <input
                type="text"
                placeholder="e.g. Erica Smith (PT-2035-091)"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">Appointment Type</label>
              <select
                value={appointmentType}
                onChange={(e) => setAppointmentType(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-hidden"
              >
                <option value="Consultation">Consultation</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Emergency">Emergency</option>
                <option value="Telemedicine">Telemedicine</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold hover:bg-muted cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 cursor-pointer"
              >
                Confirm Assignment
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
