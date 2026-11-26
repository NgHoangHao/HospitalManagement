"use client";

import { useState, useEffect, useCallback } from "react";
import { recordService } from "../services/record.service";
import {
  PatientRecordDTO,
  RecordFilterTab,
  ResultResponseDTO,
  PrescriptionResponseDTO,
} from "../types";

export function extractRecordErrorMessage(
  error: unknown,
  fallback: string
): string {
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

export function usePatientRecords() {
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

        const pageData = await recordService.getMedicalRecordsPage({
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
          extractRecordErrorMessage(err, "Could not load your medical records.")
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
      const data = await recordService.getTestResultsByMedicalRecord(
        record.recordId
      );
      setResultsList(data);
    } catch (err) {
      console.error("Failed to load test results:", err);
      setResultsError(
        extractRecordErrorMessage(
          err,
          "Failed to load test results for this record."
        )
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
      const data = await recordService.getPrescriptionByMedicalRecord(
        record.recordId
      );
      setPrescription(data);
    } catch (err) {
      console.error("Failed to load prescription:", err);
      setPrescriptionError(
        extractRecordErrorMessage(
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

  return {
    records,
    statusFilter,
    loading,
    errorMsg,
    page,
    setPage,
    size,
    totalPages,
    totalElements,
    resultModalRecord,
    resultsList,
    resultsLoading,
    resultsError,
    selectedResultDetail,
    setSelectedResultDetail,
    prescriptionModalRecord,
    prescription,
    prescriptionLoading,
    prescriptionError,
    handleFilterChange,
    handleViewResult,
    handleCloseResultModal,
    handleViewPrescription,
    handleClosePrescriptionModal,
  };
}

