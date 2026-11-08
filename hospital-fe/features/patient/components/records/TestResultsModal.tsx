"use client";

import React from "react";
import {
  Activity,
  ArrowLeft,
  Eye,
  FlaskConical,
  Image as ImageIcon,
  Loader2,
  X,
} from "lucide-react";
import {
  TestResultFlagBadge,
  TestResultStatusBadge,
} from "@/features/medical-record/components/MedicalRecordStatusBadge";
import { resolveImageUrl } from "../../data/booking";
import { PatientRecordDTO, ResultResponseDTO } from "../../types";
import { formatRecordDateTime } from "./RecordsFilterTabs";

interface TestResultsModalProps {
  record: PatientRecordDTO | null;
  resultsList: ResultResponseDTO[];
  resultsLoading: boolean;
  resultsError: string | null;
  selectedResultDetail: ResultResponseDTO | null;
  onSelectResultDetail: (res: ResultResponseDTO | null) => void;
  onClose: () => void;
}

export function TestResultsModal({
  record,
  resultsList,
  resultsLoading,
  resultsError,
  selectedResultDetail,
  onSelectResultDetail,
  onClose,
}: TestResultsModalProps) {
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[88vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            {selectedResultDetail && (
              <button
                type="button"
                onClick={() => onSelectResultDetail(null)}
                className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                title="Back to Test Results List"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-600" />
                <span>
                  {selectedResultDetail
                    ? `Result Detail: ${selectedResultDetail.testName}`
                    : "Laboratory & Diagnostic Test Results"}
                </span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Record: {record.recordCode || record.recordId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto flex-1 pr-1 space-y-4">
          {resultsLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
              <span>Loading test results...</span>
            </div>
          ) : resultsError ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-xs font-bold text-rose-600">{resultsError}</p>
            </div>
          ) : selectedResultDetail ? (
            /* SUB-VIEW: Result Detail (List detail items + Result image) */
            <div className="space-y-4">
              {/* Result Summary Info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {selectedResultDetail.testName}
                    </span>
                    {selectedResultDetail.testType && (
                      <span className="px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-200 font-semibold text-[11px]">
                        {selectedResultDetail.testType}
                      </span>
                    )}
                    <TestResultStatusBadge
                      status={selectedResultDetail.status}
                    />
                  </div>
                  <span className="text-slate-400">
                    Test Date:{" "}
                    {formatRecordDateTime(selectedResultDetail.testDate)}
                  </span>
                </div>
                {selectedResultDetail.interpretation && (
                  <p className="text-slate-600 pt-1">
                    <strong className="text-slate-700">Interpretation:</strong>{" "}
                    {selectedResultDetail.interpretation}
                  </p>
                )}
              </div>

              {/* Result Image */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-teal-600" />
                  <span>Result Image</span>
                </h4>
                {resolveImageUrl(selectedResultDetail.testResultUrl) ? (
                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 p-2">
                    <a
                      href={
                        resolveImageUrl(selectedResultDetail.testResultUrl) ||
                        "#"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <img
                        src={
                          resolveImageUrl(selectedResultDetail.testResultUrl) ||
                          ""
                        }
                        alt={selectedResultDetail.testName}
                        className="max-h-72 w-auto mx-auto rounded-xl object-contain"
                      />
                    </a>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                    No image attached for this test result.
                  </div>
                )}
              </div>

              {/* Result Items Detail List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Test Result Details ({selectedResultDetail.items?.length || 0}
                  )
                </h4>
                {selectedResultDetail.items &&
                selectedResultDetail.items.length > 0 ? (
                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-2.5 px-3 font-bold">Indicator</th>
                          <th className="py-2.5 px-3 font-bold">Value</th>
                          <th className="py-2.5 px-3 font-bold">Unit</th>
                          <th className="py-2.5 px-3 font-bold">
                            Reference Range
                          </th>
                          <th className="py-2.5 px-3 font-bold text-center">
                            Flag
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedResultDetail.items.map((item, idx) => (
                          <tr
                            key={item.itemId || idx}
                            className="hover:bg-slate-50/60"
                          >
                            <td className="py-2.5 px-3 font-bold text-slate-800">
                              {item.name}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-teal-800">
                              {item.value ?? "—"}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500">
                              {item.unit ?? "—"}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500">
                              {item.referenceRange ?? "—"}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <TestResultFlagBadge flag={item.flag} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 text-center rounded-2xl bg-slate-50 text-xs text-slate-400">
                    No detailed indicator items recorded for this result.
                  </div>
                )}
              </div>
            </div>
          ) : resultsList.length > 0 ? (
            /* MAIN VIEW: List of Test Results (without image and without detail items) */
            <div className="space-y-3">
              {resultsList.map((resItem) => (
                <div
                  key={resItem.testResultId}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:border-teal-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 text-xs flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {resItem.testName}
                      </span>
                      {resItem.testType && (
                        <span className="px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-200 font-semibold text-[10px]">
                          {resItem.testType}
                        </span>
                      )}
                      <TestResultStatusBadge status={resItem.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500">
                      <span>
                        Date:{" "}
                        <strong className="text-slate-700">
                          {formatRecordDateTime(resItem.testDate)}
                        </strong>
                      </span>
                      {resItem.result && (
                        <span>
                          Summary:{" "}
                          <strong className="text-teal-700">
                            {resItem.result}
                          </strong>
                        </span>
                      )}
                    </div>

                    {resItem.interpretation && (
                      <p className="text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200/70">
                        <span className="font-semibold text-slate-700">
                          Interpretation:{" "}
                        </span>
                        {resItem.interpretation}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectResultDetail(resItem)}
                      className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Detail</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center space-y-2">
              <FlaskConical className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-400">
                No test results found for this medical record.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
          {selectedResultDetail && (
            <button
              type="button"
              onClick={() => onSelectResultDetail(null)}
              className="px-4 py-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
            >
              Back to Results
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

