"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DoctorAvailabilityStatus,
  DoctorListItem,
} from "@/features/department-manager/types/doctor";

export type DoctorStatusFilter = "All Status" | DoctorAvailabilityStatus;

interface UseDoctorFiltersProps {
  doctors: DoctorListItem[];
  departmentName?: string | null;
}

/**
 * Client-side search/filter state for the doctor list of a single department.
 * Department tabs are limited to "All" plus the manager's own department because
 * the backend already scopes the response.
 */
export function useDoctorFilters({ doctors, departmentName }: UseDoctorFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [statusFilter, setStatusFilter] = useState<DoctorStatusFilter>("All Status");

  const availableCount = useMemo(
    () => doctors.filter((doctor) => doctor.status === "Available").length,
    [doctors]
  );

  const unavailableCount = useMemo(
    () => doctors.filter((doctor) => doctor.status === "Unavailable").length,
    [doctors]
  );

  const departments = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((doctor) => {
      if (doctor.department) set.add(doctor.department);
    });
    if (departmentName) set.add(departmentName);
    return ["All", ...Array.from(set)];
  }, [doctors, departmentName]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === "" ||
        doctor.name.toLowerCase().includes(query) ||
        doctor.specialty.toLowerCase().includes(query) ||
        doctor.department.toLowerCase().includes(query) ||
        doctor.id.toLowerCase().includes(query);

      const matchesDepartment =
        selectedDepartment === "All" ||
        doctor.department.toLowerCase() === selectedDepartment.toLowerCase();

      const matchesStatus =
        statusFilter === "All Status" || doctor.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [doctors, searchQuery, selectedDepartment, statusFilter]);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedDepartment("All");
    setStatusFilter("All Status");
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    selectedDepartment,
    setSelectedDepartment,
    statusFilter,
    setStatusFilter,
    availableCount,
    unavailableCount,
    departments,
    filteredDoctors,
    resetFilters,
  };
}
