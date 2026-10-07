"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { DoctorListItem, DoctorAvailabilityStatus } from "@/features/admin/types/doctor";

interface UseDoctorsProps {
  initialDoctors: DoctorListItem[];
}

export function useDoctors({ initialDoctors }: UseDoctorsProps) {
  const [doctors, setDoctors] = useState<DoctorListItem[]>(initialDoctors);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All Status" | DoctorAvailabilityStatus>("All Status");

  useEffect(() => {
    setDoctors(initialDoctors);
  }, [initialDoctors]);

  // Dynamic counts derived from dataset
  const availableCount = useMemo(() => {
    return doctors.filter((d) => d.status === "Available").length;
  }, [doctors]);

  const unavailableCount = useMemo(() => {
    return doctors.filter((d) => d.status === "Unavailable").length;
  }, [doctors]);

  // Unique departments for filter tabs
  const departments = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((d) => {
      if (d.department) set.add(d.department);
    });
    return ["All", ...Array.from(set)];
  }, [doctors]);

  // Filtered doctor collection
  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      // Search filter
      const matchesSearch =
        searchQuery.trim() === "" ||
        doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.id.toLowerCase().includes(searchQuery.toLowerCase());

      // Department filter
      const matchesDept =
        selectedDepartment === "All" ||
        doctor.department.toLowerCase() === selectedDepartment.toLowerCase();

      // Status filter
      const matchesStatus =
        statusFilter === "All Status" || doctor.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [doctors, searchQuery, selectedDepartment, statusFilter]);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedDepartment("All");
    setStatusFilter("All Status");
  }, []);

  const addDoctorToState = useCallback((newDoctor: DoctorListItem) => {
    setDoctors((prev) => [newDoctor, ...prev]);
  }, []);

  return {
    doctors,
    setDoctors,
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
    addDoctorToState,
  };
}
