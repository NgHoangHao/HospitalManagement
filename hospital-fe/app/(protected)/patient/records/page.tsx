"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Loader2,
  Pill,
  Stethoscope,
  X,
  ArrowLeft,
} from "lucide-react";
import { resolveImageUrl } from "@/features/patient/booking/utils";
import {
  patientService,
  PatientRecordDTO,
  ResultResponseDTO,
  PrescriptionResponseDTO,
} from "@/features/patient/services/patientService";
import {
  MedicalRecordStatusBadge,
  TestResultFlagBadge,
  TestResultStatusBadge,
} from "@/features/medical-record/components/MedicalRecordStatusBadge";

type RecordFilterTab = "ALL" | "DRAFT" | "CONFIRMED" | "CANCELLED";

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as { response?: { data?: { message?: string }; status?: number } }
    ).response;
    if (response?.data?.message) {
      return response.data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export default function MedicalRecordsListPage() {
  const [records, setRecords] = useState<PatientRecordDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<RecordFilterTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Test Results Modal State
  const [resultModalRecord, setResultModalRecord] =
    useState<PatientRecordDTO | null>(null);
  const [resultsList, setResultsList] = useState<ResultResponseDTO[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState<string | null>(null);

  // Selected Single Test Result Detail (Items + Image)
  const [selectedResultDetail, setSelectedResultDetail] =
    useState<ResultResponseDTO | null>(null);

  // Prescription Modal State
  const [prescriptionModalRecord, setPrescriptionModalRecord] =
    useState<PatientRecordDTO | null>(null);
  const [prescription, setPrescription] =
    useState<PrescriptionResponseDTO | null>(null);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [prescriptionError, setPrescriptionError] = useState<string | null>(
    null
  );

  const fetchRecords = useCallback(
    async (targetPage: number, tab: RecordFilterTab) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const filter: Record<string, string> = {};
        if (tab !== "ALL") {
          filter.status = tab;
        }

        const pageData = await patientService.getMedicalRecordsPage({
          page: targetPage,
          size,
          sortDirection: "DESC",
          filter,
        });

        setRecords(pageData.data || []);
        setTotalPages(Math.max(1, pageData.totalPages || 1));
        setTotalElements(pageData.totalElements || 0);
      } catch (err) {
        console.error("Failed to fetch patient medical records:", err);
        setErrorMsg(
          extractErrorMessage(err, "Could not load your medical records.")
        );
        setRecords([]);
        setTotalPages(1);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    },
    [size]
  );

  useEffect(() => {
    fetchRecords(page, statusFilter);
  }, [page, statusFilter, fetchRecords]);

  const handleFilterChange = (tab: RecordFilterTab) => {
    setStatusFilter(tab);
    setPage(1);
  };

  // Handler: View Result button
  const handleViewResult = async (record: PatientRecordDTO) => {
    setResultModalRecord(record);
    setSelectedResultDetail(null);
    setResultsList([]);
    setResultsError(null);
    setResultsLoading(true);

    try {
      const data = await patientService.getTestResultsByMedicalRecord(
        record.recordId
      );
      setResultsList(data);
    } catch (err) {
      console.error("Failed to load test results:", err);
      setResultsError(
        extractErrorMessage(err, "Failed to load test results for this record.")
      );
    } finally {
      setResultsLoading(false);
    }
  };

  const handleCloseResultModal = () => {
    setResultModalRecord(null);
    setSelectedResultDetail(null);
    setResultsList([]);
    setResultsError(null);
  };

  // Handler: View Prescription button
  const handleViewPrescription = async (record: PatientRecordDTO) => {
    setPrescriptionModalRecord(record);
    setPrescription(null);
    setPrescriptionError(null);
    setPrescriptionLoading(true);

    try {
      const data = await patientService.getPrescriptionByMedicalRecord(
        record.recordId
      );
      setPrescription(data);
    } catch (err) {
      console.error("Failed to load prescription:", err);
      setPrescriptionError(
        extractErrorMessage(
          err,
          "No prescription found for this medical record."
        )
      );
    } finally {
      setPrescriptionLoading(false);
    }
  };

  const handleClosePrescriptionModal = () => {
    setPrescriptionModalRecord(null);
    setPrescription(null);
    setPrescriptionError(null);
  };

  const filterTabs: { key: RecordFilterTab; label: string }[] = [
    { key: "ALL", label: "ALL" },
    { key: "DRAFT", label: "DRAFT" },
    { key: "CONFIRMED", label: "CONFIRMED" },
    { key: "CANCELLED", label: "CANCELLED" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Electronic Health & Medical Records
        </h1>
        <p className="text-xs text-slate-500">
          Your clinical consultation records, laboratory test results, and
          prescribed medications.
        </p>
      </div>

      {/* Filter Tabs: ALL, DRAFT, CONFIRMED, CANCELLED */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleFilterChange(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === tab.key
                ? "bg-teal-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Records List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500 bg-white rounded-3xl border border-slate-200/80">
          <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
          <span>Loading your medical records...</span>
        </div>
      ) : errorMsg ? (
        <div className="p-8 text-center bg-white rounded-3xl border border-rose-200 space-y-2">
          <h3 className="font-bold text-rose-700">
            Could not load your records
          </h3>
          <p className="text-xs text-slate-500">{errorMsg}</p>
        </div>
      ) : records.length > 0 ? (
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
                      • Visit Date: {formatDateTime(record.visitDate)}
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
                  onClick={() => handleViewResult(record)}
                  className="px-4 py-2 rounded-xl border border-cyan-200 bg-cyan-50/70 hover:bg-cyan-100 text-cyan-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-cyan-700" />
                  <span>View Result</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleViewPrescription(record)}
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
                Showing page <strong className="text-slate-800">{page}</strong>{" "}
                of <strong className="text-slate-800">{totalPages}</strong> (
                {totalElements} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-700">No Medical Records Found</h3>
          <p className="text-xs text-slate-400">
            No medical records match the selected status filter ({statusFilter}
            ).
          </p>
          <div className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Stethoscope className="w-3.5 h-3.5" /> Records are maintained by
            your attending doctor.
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 1: Test Results List & Result Detail (Items + Image)          */}
      {/* =================================================================== */}
      {resultModalRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[88vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                {selectedResultDetail && (
                  <button
                    type="button"
                    onClick={() => setSelectedResultDetail(null)}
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
                    Record:{" "}
                    {resultModalRecord.recordCode || resultModalRecord.recordId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseResultModal}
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
                  <p className="text-xs font-bold text-rose-600">
                    {resultsError}
                  </p>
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
                        {formatDateTime(selectedResultDetail.testDate)}
                      </span>
                    </div>
                    {selectedResultDetail.interpretation && (
                      <p className="text-slate-600 pt-1">
                        <strong className="text-slate-700">
                          Interpretation:
                        </strong>{" "}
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
                            resolveImageUrl(
                              selectedResultDetail.testResultUrl
                            ) || "#"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <img
                            src={
                              resolveImageUrl(
                                selectedResultDetail.testResultUrl
                              ) || ""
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
                      Test Result Details (
                      {selectedResultDetail.items?.length || 0})
                    </h4>
                    {selectedResultDetail.items &&
                    selectedResultDetail.items.length > 0 ? (
                      <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-2.5 px-3 font-bold">
                                Indicator
                              </th>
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
                              {formatDateTime(resItem.testDate)}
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
                          onClick={() => setSelectedResultDetail(resItem)}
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
                  onClick={() => setSelectedResultDetail(null)}
                  className="px-4 py-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
                >
                  Back to Results
                </button>
              )}
              <button
                type="button"
                onClick={handleCloseResultModal}
                className="px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: Prescription View                                          */}
      {/* =================================================================== */}
      {prescriptionModalRecord && (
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
                  Record:{" "}
                  {prescriptionModalRecord.recordCode ||
                    prescriptionModalRecord.recordId}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClosePrescriptionModal}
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
                        {formatDateTime(prescription.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Updated At
                      </span>
                      <span className="font-semibold text-slate-800">
                        {formatDateTime(prescription.updatedAt)}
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
              onClick={handleClosePrescriptionModal}
              className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
