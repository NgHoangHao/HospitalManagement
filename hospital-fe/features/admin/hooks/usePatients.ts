"use client";

import { useState, useMemo } from "react";
import { PatientListItem, Gender, PatientType } from "@/features/admin/types/patient";

interface UsePatientsProps {
  initialPatients: PatientListItem[];
}

export function usePatients({ initialPatients }: UsePatientsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState<Gender | "All">("All");
  const [ageFilter, setAgeFilter] = useState<string>("All");
  const [patientTypeFilter, setPatientTypeFilter] = useState<PatientType | "All">("All");
  const [conditionFilter, setConditionFilter] = useState<string>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Derived conditions list for filter dropdown
  const availableConditions = useMemo(() => {
    const conditions = new Set<string>();
    initialPatients.forEach((p) => {
      if (p.condition) conditions.add(p.condition);
    });
    return ["All", ...Array.from(conditions)];
  }, [initialPatients]);

  // Filtering logic
  const filteredPatients = useMemo(() => {
    return initialPatients.filter((patient) => {
      // Search query filter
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

      // Gender filter
      if (genderFilter !== "All" && patient.gender !== genderFilter) {
        return false;
      }

      // Patient Type filter
      if (patientTypeFilter !== "All" && patient.patientType !== patientTypeFilter) {
        return false;
      }

      // Condition filter
      if (conditionFilter !== "All" && patient.condition !== conditionFilter) {
        return false;
      }

      // Age filter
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
    initialPatients,
    searchQuery,
    genderFilter,
    ageFilter,
    patientTypeFilter,
    conditionFilter,
  ]);

  // Selection handlers
  const toggleSelectPatient = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredPatients.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPatients.map((p) => p.id));
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setGenderFilter("All");
    setAgeFilter("All");
    setPatientTypeFilter("All");
    setConditionFilter("All");
  };

  return {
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
    filteredPatients,
    resetFilters,
  };
}
