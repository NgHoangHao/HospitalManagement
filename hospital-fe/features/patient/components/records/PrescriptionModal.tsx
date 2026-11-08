"use client";

import React from "react";
import { Loader2, Pill, X } from "lucide-react";
import { PatientRecordDTO, PrescriptionResponseDTO } from "../../types";
import { formatRecordDateTime } from "./RecordsFilterTabs";

interface PrescriptionModalProps {
  record: PatientRecordDTO | null;
  prescription: PrescriptionResponseDTO | null;
  prescriptionLoading: boolean;
  prescriptionError: string | null;
  onClose: () => void;
}

export function PrescriptionModal({
  record,
  prescription,
  prescriptionLoading,
  prescriptionError,
  onClose,
}: PrescriptionModalProps) {
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Pill className="w-4 h-4 text-teal-600" />
              <span>Prescription Details</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Record: {record.recordCode || record.recordId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 pr-1 space-y-4">
          {prescriptionLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
              <span>Loading prescription...</span>
            </div>
          ) : prescriptionError || !prescription ? (
            <div className="py-12 text-center space-y-2">
              <Pill className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">
                {prescriptionError ||
                  "No prescription found for this medical record."}
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Created At
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formatRecordDateTime(prescription.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Updated At
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formatRecordDateTime(prescription.updatedAt)}
                  </span>
                </div>
              </div>

              {prescription.prescriptionDetail &&
              prescription.prescriptionDetail.length > 0 ? (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Prescribed Medications (
                    {prescription.prescriptionDetail.length})
                  </h4>
                  {prescription.prescriptionDetail.map((med, idx) => (
                    <div
                      key={med.prescriptionDetailId || idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {idx + 1}. {med.medicineName}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-bold text-xs">
                          Qty: {med.quantity ?? "—"}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        <span className="font-semibold text-slate-700">
                          Instruction:{" "}
                        </span>
                        {med.instruction || "—"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : prescription.medicineName ? (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {prescription.medicineName}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-bold text-xs">
                      Qty: {prescription.quantity ?? "—"}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-700">
                      Instruction:{" "}
                    </span>
                    {prescription.instruction || "—"}
                  </p>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400">
                  No medications listed in this prescription.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

