"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Department, DepartmentRequest, DepartmentStat } from "@/features/admin/types/department";
import { departmentService } from "@/features/admin/services/department.service";

export type StaffFilterOption = "all" | "ACTIVE" | "INACTIVE";

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [staffFilter, setStaffFilter] = useState<StaffFilterOption>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await departmentService.getDepartments();
      setDepartments(data);
    } catch (err) {
      console.error("Failed to load departments:", err);
      setError("Failed to load departments. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  /** Derive summary stats from real data */
  const stats = useMemo<DepartmentStat[]>(() => {
    const total = departments.length;
    const active = departments.filter((d) => d.status === "ACTIVE").length;
    const inactive = departments.filter((d) => d.status === "INACTIVE").length;
    return [
      { title: "Total", value: total, subtext: "departments", iconName: "building" },
      { title: "Active", value: active, subtext: "currently active", iconName: "specialty" },
      { title: "Inactive", value: inactive, subtext: "currently inactive", iconName: "users" },
    ];
  }, [departments]);

  const filteredDepartments = useMemo(() => {
    return departments.filter((dept) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = dept.departmentName.toLowerCase().includes(q);
        const matchesDesc = dept.description.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc) return false;
      }
      if (staffFilter !== "all" && dept.status !== staffFilter) return false;
      return true;
    });
  }, [departments, searchQuery, staffFilter]);

  const resetFilters = () => {
    setSearchQuery("");
    setStaffFilter("all");
    setLocationFilter("all");
  };

  // ── Mutations ────────────────────────────────────────────────────────────────

  const addDepartment = useCallback(async (data: DepartmentRequest) => {
    await departmentService.createDepartment(data);
    await loadDepartments();
  }, [loadDepartments]);

  const editDepartment = useCallback(
    async (departmentId: string, data: DepartmentRequest) => {
      await departmentService.updateDepartment(departmentId, data);
      await loadDepartments();
    },
    [loadDepartments]
  );

  const removeDepartment = useCallback(async (departmentId: string) => {
    await departmentService.deleteDepartment(departmentId);
    setDepartments((prev) => prev.filter((d) => d.departmentId !== departmentId));
  }, []);

  return {
    departments: filteredDepartments,
    allCount: departments.length,
    staffBreakdown: [] as never[],
    stats,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    staffFilter,
    setStaffFilter,
    locationFilter,
    setLocationFilter,
    resetFilters,
    addDepartment,
    editDepartment,
    removeDepartment,
  };
}
