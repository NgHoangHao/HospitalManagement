"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ChevronRight,
  FileText,
  Loader2,
  Stethoscope,
} from "lucide-react";
import { useMyMedicalRecords } from "@/features/medical-record/hooks/useMedicalRecords";
import { MedicalRecordStatusBadge } from "@/features/medical-record/components/MedicalRecordStatusBadge";

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

export default function MedicalRecordsListPage() {
  const { data: records = [], isLoading, isError, error } = useMyMedicalRecords();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Electronic Health & Medical Records
        </h1>
        <p className="text-xs text-slate-500">
          Your clinical consultation records with the laboratory results attached to each visit.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your medical records...
        </div>
      ) : isError ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-rose-200 space-y-2">
          <h3 className="font-bold text-rose-700">Could not load your records</h3>
          <p className="text-xs text-slate-500">{(error as Error)?.message}</p>
        </div>
      ) : records.length > 0 ? (
        <div className="space-y-4">
          {records.map((record) => (
            <div
              key={record.recordId}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:border-teal-300 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {record.departmentName ?? "General consultation"}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Record Code: {record.recordCode ?? "—"} • Visit Date:{" "}
                      {formatDateTime(record.visitDate)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MedicalRecordStatusBadge status={record.status} />
                  <span className="text-xs font-semibold text-slate-600">
                    Attending Doctor: <strong>{record.doctorName ?? "—"}</strong>
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="font-bold text-slate-500">Clinical Diagnosis: </span>
                  <span className="font-bold text-teal-800 text-sm">{record.diagnosis || "—"}</span>
                </div>
                {record.status === "CANCELLED" && record.cancelReason && (
                  <div className="text-rose-600 font-medium">
                    Cancelled: {record.cancelReason}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200 font-medium">
                    <Activity className="w-3.5 h-3.5" />
                    {record.testResultCount} Lab / Diagnostic Findings
                  </span>
                </div>

                <Link
                  href={`/patient/records/${record.recordId}`}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>View Details</span>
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
          <p className="text-xs text-slate-400">
            Your clinical visit summaries and diagnostic findings will appear here once a doctor
            creates a record for your visit.
          </p>
          <div className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Stethoscope className="w-3.5 h-3.5" /> Records are maintained by your doctor.
          </div>
        </div>
      )}
    </div>
  );
}
