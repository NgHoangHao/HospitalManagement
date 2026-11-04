"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { getPatients } from "@/features/cashier/services/patient.service";
import {
  Gender,
  PatientListItem,
  PatientType,
} from "@/features/cashier/types/patient";

/**
 * Loads the cashier patient list and owns the toolbar filters plus row
 * selection. Filtering stays client-side because the list is capped at 50 rows.
 */
export function usePatients() {
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState<Gender | "All">("All");
  const [ageFilter, setAgeFilter] = useState<string>("All");
  const [patientTypeFilter, setPatientTypeFilter] = useState<PatientType | "All">("All");
  const [conditionFilter, setConditionFilter] = useState<string>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPatients(await getPatients());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patients");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // State is only set inside the async callback, never synchronously in this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const availableConditions = useMemo(() => {
    const conditions = new Set<string>();
    patients.forEach((patient) => {
      if (patient.condition) conditions.add(patient.condition);
    });
    return ["All", ...Array.from(conditions)];
  }, [patients]);

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          patient.name.toLowerCase().includes(query) ||
          patient.id.toLowerCase().includes(query) ||
          patient.doctorName.toLowerCase().includes(query) ||
          (patient.condition?.toLowerCase().includes(query) ?? false) ||
          (patient.department?.toLowerCase().includes(query) ?? false);
        if (!matchesSearch) return false;
      }

      if (genderFilter !== "All" && patient.gender !== genderFilter) {
        return false;
      }

      if (patientTypeFilter !== "All" && patient.patientType !== patientTypeFilter) {
        return false;
      }

      if (conditionFilter !== "All" && patient.condition !== conditionFilter) {
        return false;
      }

      if (ageFilter !== "All") {
        const age = patient.age;
        if (ageFilter === "0-17" && (age < 0 || age > 17)) return false;
        if (ageFilter === "18-30" && (age < 18 || age > 30)) return false;
        if (ageFilter === "31-45" && (age < 31 || age > 45)) return false;
        if (ageFilter === "46-60" && (age < 46 || age > 60)) return false;
        if (ageFilter === "61+" && age < 61) return false;
      }

      return true;
    });
  }, [
    patients,
    searchQuery,
    genderFilter,
    ageFilter,
    patientTypeFilter,
    conditionFilter,
  ]);

  const toggleSelectPatient = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) =>
      prev.length === filteredPatients.length
        ? []
        : filteredPatients.map((patient) => patient.id)
    );
  }, [filteredPatients]);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setGenderFilter("All");
    setAgeFilter("All");
    setPatientTypeFilter("All");
    setConditionFilter("All");
  }, []);

  return {
    patients: filteredPatients,
    loading,
    error,
    refresh: load,
    availableConditions,
    selectedIds,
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
    toggleSelectPatient,
    toggleSelectAll,
    resetFilters,
  };
}
