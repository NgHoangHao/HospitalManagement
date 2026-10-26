'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FolderHeart,
  Search,
  User,
  Phone,
  ShieldAlert,
  Calendar,
  FileText,
  Activity,
  ChevronRight,
  Pill,
} from 'lucide-react';
import { initialMockQueue } from '@/features/doctor/data/mockDoctorData';

export default function DoctorPatientsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(initialMockQueue[0].patientId);

  const filteredPatients = initialMockQueue.filter(
    (p) =>
      p.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.patientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.preExistingConditions.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedPatient = initialMockQueue.find((p) => p.patientId === selectedPatientId) || initialMockQueue[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <FolderHeart className="w-7 h-7 text-primary" />
          Electronic Medical Records (EMR)
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Patient health history, longitudinal records, chronic conditions, and previous clinical visits.
        </p>
      </div>

      {/* Grid: Patient List (Left 1 col) & EMR Details (Right 2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Directory List */}
        <div className="lg:col-span-1 rounded-3xl bg-card border border-border p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, ID, disease..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-background border border-border text-foreground focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredPatients.map((p) => {
              const isSelected = p.patientId === selectedPatientId;
              return (
                <div
                  key={p.patientId}
                  onClick={() => setSelectedPatientId(p.patientId)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-sm'
                      : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                      alt={p.patientName}
                      className="w-10 h-10 rounded-xl object-cover ring-1 ring-border"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-xs text-foreground truncate">{p.patientName}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">{p.patientId} • {p.patientAge} yrs</p>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Patient EMR Detailed View */}
        <div className="lg:col-span-2 rounded-3xl bg-card border border-border p-6 shadow-sm space-y-6">
          {selectedPatient && (
            <>
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedPatient.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                    alt={selectedPatient.patientName}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-primary/20"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-foreground">{selectedPatient.patientName}</h2>
                    <p className="text-xs text-muted-foreground">
                      {selectedPatient.patientGender}, {selectedPatient.patientAge} years old • Blood: <span className="font-bold text-foreground">{selectedPatient.bloodType || 'O+'}</span>
                    </p>
                    <p className="text-xs font-mono text-primary mt-0.5">{selectedPatient.patientId}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/doctor/medical-records?patientId=${selectedPatient.patientId}`}
                    className="px-4 py-2 rounded-xl bg-muted text-foreground font-semibold text-xs hover:bg-muted/70 transition-all text-center"
                  >
                    View Medical Records
                  </Link>
                  <Link
                    href={`/doctor/consultation/${selectedPatient.ticketId}`}
                    className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-all text-center"
                  >
                    Start New Consultation
                  </Link>
                </div>
              </div>

              {/* Allergy & Chronic Conditions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-400">
                  <div className="flex items-center gap-1.5 font-bold mb-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>Allergies Recorded:</span>
                  </div>
                  {selectedPatient.allergies.length > 0 ? (
                    <div className="space-y-1">
                      {selectedPatient.allergies.map((a) => (
                        <div key={a.id} className="text-[11px] font-semibold">
                          ⚠️ {a.allergen} ({a.reaction}) - <span className="uppercase">{a.severity}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">No known drug allergies reported.</p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-muted/40 border border-border text-xs">
                  <p className="font-bold text-foreground mb-2">Chronic Conditions / History</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPatient.preExistingConditions.map((c, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-background border border-border text-[11px] font-medium text-foreground">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Longitudinal Clinical History Timeline */}
              <div>
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  Past Clinical Encounters & Prescriptions
                </h3>
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-muted/20 border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground">Cardiology Outpatient Follow-up</span>
                      <span className="text-muted-foreground font-mono">2026-06-10 (Dr. Alexander Hayes)</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Diagnosis: <span className="font-semibold text-foreground">I10 - Essential Hypertension</span>. Patient reported good tolerance to Amlodipine 5mg. BP measured at 128/82 mmHg.
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-primary pt-1">
                      <Pill className="w-3.5 h-3.5" />
                      <span>Prescribed: Amlodipine 5mg (30 tabs), Atorvastatin 20mg (30 tabs)</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/20 border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground">General Medical Health Checkup</span>
                      <span className="text-muted-foreground font-mono">2026-01-15 (Internal Medicine Clinic)</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Complete blood count and lipid profile performed. Total cholesterol elevated at 5.8 mmol/L. Diet counseling advised.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
