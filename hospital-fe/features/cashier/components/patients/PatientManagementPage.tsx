"use client";

import { UserPlus } from "lucide-react";

import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";
import { PatientsTableToolbar } from "@/features/cashier/components/patients/PatientsTableToolbar";
import { PatientsTable } from "@/features/cashier/components/patients/PatientsTable";
import { usePatients } from "@/features/cashier/hooks/usePatients";

export function PatientManagementPage() {
  const {
    patients,
    loading,
    error,
    refresh,
    searchQuery,
    setSearchQuery,
    genderFilter,
    setGenderFilter,
    ageFilter,
    setAgeFilter,
    patientTypeFilter,
    setPatientTypeFilter,
    conditionFilter,
    setConditionFilter,
    availableConditions,
    selectedIds,
    toggleSelectPatient,
    toggleSelectAll,
    resetFilters,
  } = usePatients();

  return (
    <CashierPageShell>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Patients Management
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Overview of inpatient &amp; outpatient records, health statuses, and
            assignments.
          </p>
        </div>

        <button
          onClick={() => alert("Add New Patient feature clicked.")}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add New Patient</span>
        </button>
      </div>

      <PatientsTableToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        genderFilter={genderFilter}
        onGenderFilterChange={setGenderFilter}
        ageFilter={ageFilter}
        onAgeFilterChange={setAgeFilter}
        patientTypeFilter={patientTypeFilter}
        onPatientTypeFilterChange={setPatientTypeFilter}
        conditionFilter={conditionFilter}
        onConditionFilterChange={setConditionFilter}
        availableConditions={availableConditions}
        onResetFilters={resetFilters}
      />

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">Unable to load patients</p>
          <p className="mt-1 text-xs text-destructive/80">{error}</p>
          <button
            onClick={() => void refresh()}
            className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span>Loading patients data...</span>
          </div>
        </div>
      ) : (
        <PatientsTable
          patients={patients}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelectPatient}
          onToggleSelectAll={toggleSelectAll}
        />
      )}
    </CashierPageShell>
  );
}
