"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  FlaskConical,
  ArrowLeft,
  Calendar,
  HeartPulse,
  Loader2,
  Printer,
  Stethoscope,
  User,
} from "lucide-react";
import {
  MedicalRecordStatusBadge,
  TestResultFlagBadge,
  TestResultStatusBadge,
} from "@/features/medical-record/components/MedicalRecordStatusBadge";
import { MedicalRecord } from "@/features/medical-record/types";

import { PatientServicesList } from "@/features/patient/components/records/PatientServicesList";
function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

function Section({
  title,
  content,
  highlight = false,
}: {
  title: string;
  content: string | null | undefined;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-3">
      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {title}
      </h4>
      <p
        className={
          highlight
            ? "mt-1 whitespace-pre-wrap text-sm font-bold text-teal-800"
            : "mt-1 whitespace-pre-wrap text-xs text-slate-700"
        }
      >
        {content || "—"}
      </p>
    </div>
  );
}

interface MedicalRecordDetailViewProps {
  record: MedicalRecord | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
}

export function MedicalRecordDetailView({
  record,
  isLoading,
  isError,
  error,
}: MedicalRecordDetailViewProps) {
  if (isLoading) {
    return (
      <div className="py-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
        <p className="text-sm text-slate-500">
          Loading medical record details...
        </p>
      </div>
    );
  }

  if (isError || !record) {
    return (
      <div className="max-w-md mx-auto py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
        <HeartPulse className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Record Not Found</h2>
        <p className="text-xs text-slate-500">{(error as Error)?.message}</p>
        <Link
          href="/patient/records"
          className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-2xl text-xs font-bold"
        >
          Back to Records
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/patient/records"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Medical Records</span>
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Record</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-mono text-lg font-black text-slate-900">
                {record.recordCode ?? record.recordId}
              </h1>
              <MedicalRecordStatusBadge status={record.status} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {record.departmentName ?? "General consultation"} •{" "}
              {formatDateTime(record.visitDate)}
            </p>
          </div>
          <div className="text-xs text-slate-600 space-y-1 text-right">
            <p className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-teal-600" />{" "}
              {record.patientName ?? "—"}
            </p>
            <p className="inline-flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-teal-600" />{" "}
              {record.doctorName ?? "—"}
            </p>
            <p className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-teal-600" />{" "}
              {formatDateTime(record.createdAt)}
            </p>
          </div>
        </div>

        {record.status === "CANCELLED" && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            This record was cancelled on {formatDateTime(record.cancelledAt)}.
            {record.cancelReason ? ` Reason: ${record.cancelReason}` : ""}
          </div>
        )}

        <div className="grid gap-3 text-xs md:grid-cols-2">
          <Section title="Symptoms" content={record.symptoms} />
          <Section
            title="Clinical findings"
            content={record.clinicalFindings}
          />
          <Section title="Diagnosis" content={record.diagnosis} highlight />
          <Section
            title="Treatment plan"
            content={record.treatmentPlan ?? record.treatment}
          />
          <div className="md:col-span-2">
            <Section title="Notes" content={record.notes} />
          </div>
        </div>

        {/* Services the doctor ordered for this visit */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4 text-violet-600" />
            <span>SERVICES ORDERED</span>
          </h3>
          <PatientServicesList recordId={record.recordId} />
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-cyan-600" />
            <span>
              LABORATORY & DIAGNOSTIC RESULTS ({record.testResults.length})
            </span>
          </h3>

          {record.testResults.length === 0 ? (
            <p className="text-xs text-slate-400">
              No test results have been recorded for this visit.
            </p>
          ) : (
            <div className="space-y-4">
              {record.testResults.map((result) => (
                <div
                  key={result.testResultId}
                  className="border border-slate-200 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800">
                        {result.testName}
                      </span>
                      <TestResultStatusBadge status={result.status} />
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(result.testDate)}
                    </span>
                  </div>

                  {result.interpretation && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2">
                      {result.interpretation}
                    </p>
                  )}

                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2.5 px-3 font-bold">Indicator</th>
                          <th className="py-2.5 px-3 font-bold">
                            Observed Value
                          </th>
                          <th className="py-2.5 px-3 font-bold">Unit</th>
                          <th className="py-2.5 px-3 font-bold">
                            Reference Range
                          </th>
                          <th className="py-2.5 px-3 font-bold text-center">
                            Evaluation
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.items.map((item) => (
                          <tr
                            key={item.itemId}
                            className="hover:bg-slate-50/50"
                          >
                            <td className="py-3 px-3 font-bold text-slate-800">
                              {item.name}
                            </td>
                            <td className="py-3 px-3 font-semibold text-teal-800">
                              {item.value ?? "—"}
                            </td>
                            <td className="py-3 px-3 text-slate-500">
                              {item.unit ?? "—"}
                            </td>
                            <td className="py-3 px-3 text-slate-500">
                              {item.referenceRange ?? "—"}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <TestResultFlagBadge flag={item.flag} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {result.status === "CANCELLED" && result.cancelReason && (
                    <p className="text-[11px] text-rose-600">
                      Cancelled: {result.cancelReason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
