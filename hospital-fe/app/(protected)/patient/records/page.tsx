"use client";

import React from "react";
import { usePatientRecords } from "@/features/patient/hooks/usePatientRecords";
import { RecordsFilterTabs } from "@/features/patient/components/records/RecordsFilterTabs";
import { RecordsList } from "@/features/patient/components/records/RecordsList";
import { TestResultsModal } from "@/features/patient/components/records/TestResultsModal";
import { PrescriptionModal } from "@/features/patient/components/records/PrescriptionModal";

export default function PatientRecordsPage() {
  const {
    records,
    statusFilter,
    loading,
    errorMsg,
    page,
    setPage,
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
  } = usePatientRecords();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Medical Records & Prescriptions
          </h1>
          <p className="text-xs text-slate-500">
            Access your clinical consultations, diagnoses, test results, and
            prescribed medications
          </p>
        </div>
      </div>

      <RecordsFilterTabs
        statusFilter={statusFilter}
        onFilterChange={handleFilterChange}
      />

      <RecordsList
        loading={loading}
        errorMsg={errorMsg}
        records={records}
        statusFilter={statusFilter}
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setPage}
        onViewResult={handleViewResult}
        onViewPrescription={handleViewPrescription}
      />

      <TestResultsModal
        record={resultModalRecord}
        resultsList={resultsList}
        resultsLoading={resultsLoading}
        resultsError={resultsError}
        selectedResultDetail={selectedResultDetail}
        onSelectResultDetail={setSelectedResultDetail}
        onClose={handleCloseResultModal}
      />

      <PrescriptionModal
        record={prescriptionModalRecord}
        prescription={prescription}
        prescriptionLoading={prescriptionLoading}
        prescriptionError={prescriptionError}
        onClose={handleClosePrescriptionModal}
      />
    </div>
  );
}
