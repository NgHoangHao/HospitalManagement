"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  FlaskConical,
  Loader2,
  Pill,
  Stethoscope,
} from "lucide-react";
import { MedicalRecordStatusBadge } from "@/features/medical-record/components/MedicalRecordStatusBadge";
import { PatientRecordDTO, RecordFilterTab } from "../../types";
import { formatRecordDateTime } from "./RecordsFilterTabs";

interface RecordsListProps {
  loading: boolean;
  errorMsg: string | null;
  records: PatientRecordDTO[];
  statusFilter: RecordFilterTab;
  page: number;
  totalPages: number;
  totalElements: number;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
  onViewResult: (record: PatientRecordDTO) => void;
  onViewPrescription: (record: PatientRecordDTO) => void;
}

export function RecordsList({
  loading,
  errorMsg,
  records,
  statusFilter,
  page,
  totalPages,
  totalElements,
  onPageChange,
  onViewResult,
  onViewPrescription,
}: RecordsListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500 bg-white rounded-3xl border border-slate-200/80">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
        <span>Loading your medical records...</span>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-rose-200 space-y-2">
        <h3 className="font-bold text-rose-700">Could not load your records</h3>
        <p className="text-xs text-slate-500">{errorMsg}</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
        <FileText className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="font-bold text-slate-700">No Medical Records Found</h3>
        <p className="text-xs text-slate-400">
          No medical records match the selected status filter ({statusFilter}).
        </p>
        <div className="inline-flex items-center gap-1 text-xs text-slate-400">
          <Stethoscope className="w-3.5 h-3.5" /> Records are maintained by your
          attending doctor.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <div
          key={record.recordId}
          className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:border-teal-300 transition-all space-y-4"
        >
          {/* Top Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {record.departmentName ?? "General Consultation"}
                </h3>
                <p className="text-xs text-slate-400">
                  Record Code:{" "}
                  <span className="font-mono font-semibold text-slate-600">
                    {record.recordCode ?? "—"}
                  </span>{" "}
                  • Visit Date: {formatRecordDateTime(record.visitDate)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <MedicalRecordStatusBadge status={record.status} />
              <span className="text-xs font-semibold text-slate-600">
                Doctor: <strong>{record.doctorName ?? "—"}</strong>
              </span>
            </div>
          </div>

          {/* Clinical Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Clinical Diagnosis
              </span>
              <span className="font-bold text-teal-800 text-sm mt-0.5 block">
                {record.diagnosis || "—"}
              </span>
            </div>

            <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Symptoms
              </span>
              <span className="text-slate-700 mt-0.5 block">
                {record.symptoms || "—"}
              </span>
            </div>

            {(record.clinicalFindings ||
              record.treatmentPlan ||
              record.treatment) && (
              <>
                <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Clinical Findings
                  </span>
                  <span className="text-slate-700 mt-0.5 block">
                    {record.clinicalFindings || "—"}
                  </span>
                </div>

                <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Treatment Plan
                  </span>
                  <span className="text-slate-700 mt-0.5 block">
                    {record.treatmentPlan || record.treatment || "—"}
                  </span>
                </div>
              </>
            )}

            {record.notes && (
              <div className="sm:col-span-2 bg-slate-50/80 rounded-2xl p-3 border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Notes
                </span>
                <span className="text-slate-700 mt-0.5 block">
                  {record.notes}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons: viewResult & viewPrescription */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onViewResult(record)}
              className="px-4 py-2 rounded-xl border border-cyan-200 bg-cyan-50/70 hover:bg-cyan-100 text-cyan-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <FlaskConical className="w-3.5 h-3.5 text-cyan-700" />
              <span>View Result</span>
            </button>

            <button
              type="button"
              onClick={() => onViewPrescription(record)}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Pill className="w-3.5 h-3.5" />
              <span>View Prescription</span>
            </button>
          </div>
        </div>
      ))}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span>
            Showing page <strong className="text-slate-800">{page}</strong> of{" "}
            <strong className="text-slate-800">{totalPages}</strong> (
            {totalElements} total)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

