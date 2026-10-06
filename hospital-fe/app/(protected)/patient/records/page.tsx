"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Calendar,
  Stethoscope,
  Pill,
  Activity,
  ChevronRight,
  ArrowRight,
  HeartPulse,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { MedicalRecord } from "@/features/patient/types";

export default function MedicalRecordsListPage() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientService.getMedicalRecords().then((data) => {
      setRecords(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Electronic Health & Medical Records</h1>
        <p className="text-xs text-slate-500">
          Comprehensive lookup of clinical consultation records, visit history, prescriptions, and laboratory/diagnostic imaging findings
        </p>
      </div>

      {/* Medical Timeline Records */}
      {records.length > 0 ? (
        <div className="space-y-4">
          {records.map((record) => (
            <div
              key={record.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:border-teal-300 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{record.departmentName}</h3>
                    <p className="text-xs text-slate-400">Record Code: {record.code} • Visit Date: {record.visitDate}</p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-slate-600">
                  Attending Doctor: <strong>{record.doctorTitle} {record.doctorName}</strong>
                </span>
              </div>

              {/* Diagnosis and Symptoms */}
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="font-bold text-slate-500">Clinical Diagnosis: </span>
                  <span className="font-bold text-teal-800 text-sm">{record.diagnosis}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500">Reported Symptoms: </span>
                  <span className="text-slate-700">{record.symptoms}</span>
                </div>
              </div>

              {/* Vitals Summary Pill Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-3 rounded-2xl">
                <div>
                  <span className="text-slate-400 text-[10px] block">Blood Pressure</span>
                  <span className="font-bold text-slate-800">{record.vitals.bloodPressure}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Heart Rate</span>
                  <span className="font-bold text-slate-800">{record.vitals.heartRate} bpm</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Temperature</span>
                  <span className="font-bold text-slate-800">{record.vitals.temperature} °C</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">BMI Index</span>
                  <span className="font-bold text-teal-700">{record.vitals.bmi} (Normal)</span>
                </div>
              </div>

              {/* Badges for attached prescription / labs */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs">
                  {record.prescription && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                      <Pill className="w-3.5 h-3.5" />
                      {record.prescription.medicines.length} Prescribed Medications
                    </span>
                  )}
                  {record.labResults && record.labResults.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200 font-medium">
                      <Activity className="w-3.5 h-3.5" />
                      {record.labResults.length} Lab / Diagnostic Findings
                    </span>
                  )}
                </div>

                <Link
                  href={`/patient/records/${record.id}`}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>View Details & Prescription</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-700">No Medical Records Found</h3>
          <p className="text-xs text-slate-400">Your clinical visit summaries, diagnostic findings, and prescriptions will appear here once an appointment is completed.</p>
        </div>
      )}
    </div>
  );
}
