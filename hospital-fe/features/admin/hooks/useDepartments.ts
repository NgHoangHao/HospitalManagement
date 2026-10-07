"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Department,
  StaffBreakdown,
  DepartmentStat,
} from "@/features/admin/types/department";
import { departmentService } from "@/features/admin/services/department.service";

export type StaffFilterOption = "all" | "under20" | "20-24" | "25plus";

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [staffBreakdown, setStaffBreakdown] = useState<StaffBreakdown[]>([]);
  const [stats, setStats] = useState<DepartmentStat[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [staffFilter, setStaffFilter] = useState<StaffFilterOption>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [deptsData, breakdownData, statsData] = await Promise.all([
          departmentService.getDepartments(),
          departmentService.getStaffBreakdown(),
          departmentService.getDepartmentStats(),
        ]);
        setDepartments(deptsData);
        setStaffBreakdown(breakdownData);
        setStats(statsData);
      } catch (err) {
        console.error("Failed to load departments data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredDepartments = useMemo(() => {
    return departments.filter((dept) => {
      // 1. Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = dept.name.toLowerCase().includes(q);
        const matchesLocation = dept.location.toLowerCase().includes(q);
        const matchesDesc = dept.description.toLowerCase().includes(q);

        if (!matchesName && !matchesLocation && !matchesDesc) {
          return false;
        }
      }

      // 2. Staff Count Filter
      if (staffFilter === "under20" && dept.staffCount >= 20) return false;
      if (
        staffFilter === "20-24" &&
        (dept.staffCount < 20 || dept.staffCount > 24)
      )
        return false;
      if (staffFilter === "25plus" && dept.staffCount < 25) return false;

      // 3. Location Filter
      if (
        locationFilter !== "all" &&
        !dept.location.toLowerCase().includes(locationFilter.toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [departments, searchQuery, staffFilter, locationFilter]);

  const resetFilters = () => {
    setSearchQuery("");
    setStaffFilter("all");
    setLocationFilter("all");
  };

  return {
    departments: filteredDepartments,
    allCount: departments.length,
    staffBreakdown,
    stats,
    loading,
    searchQuery,
    setSearchQuery,
    staffFilter,
    setStaffFilter,
    locationFilter,
    setLocationFilter,
    resetFilters,
  };
}
