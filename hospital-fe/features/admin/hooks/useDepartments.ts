"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Department,
  DepartmentRequest,
  DepartmentStat,
  StaffBreakdown,
} from "@/features/admin/types/department";
import { departmentService } from "@/features/admin/services/department.service";
import { getDoctors } from "@/features/admin/services/doctor.service";
import { DoctorListItem } from "@/features/admin/types/doctor";
import { toast } from "sonner";

export type StaffFilterOption = "all" | "ACTIVE" | "INACTIVE";

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<DoctorListItem[]>([]);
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
      const [deptData, doctorData] = await Promise.all([
        departmentService.getDepartments(),
        getDoctors().catch(() => [] as DoctorListItem[]),
      ]);
      setDepartments(deptData);
      setDoctors(doctorData);
    } catch (err) {
      console.error("Failed to load departments:", err);
      setError("Failed to load departments. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      departmentService.getDepartments(),
      getDoctors().catch(() => [] as DoctorListItem[]),
    ])
      .then(([deptData, doctorData]) => {
        if (cancelled) return;
        setDepartments(deptData);
        setDoctors(doctorData);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load departments:", err);
        setError("Failed to load departments. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  /** Derive doctor breakdown per department from GET /doctors */
  const staffBreakdown = useMemo<StaffBreakdown[]>(() => {
    if (departments.length === 0) return [];
    return departments.slice(0, 8).map((dept) => {
      const matching = doctors.filter(
        (d) => d.department.toLowerCase() === dept.departmentName.toLowerCase()
      );
      const activeCount = matching.filter((d) => d.status === "Available").length;
      const inactiveCount = matching.length - activeCount;
      return {
        department: dept.departmentName,
        doctors: activeCount,
        nurses: 0,
        specialists: 0,
        supportStaff: inactiveCount,
      };
    });
  }, [departments, doctors]);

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
    try {
      await departmentService.createDepartment(data);
      await loadDepartments();
      toast.success("Department added successfully");
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to add department";
      toast.error(msg);
      throw error;
    }
  }, [loadDepartments]);

  const editDepartment = useCallback(
    async (departmentId: string, data: DepartmentRequest) => {
      try {
        await departmentService.updateDepartment(departmentId, data);
        await loadDepartments();
        toast.success("Department updated successfully");
      } catch (error: unknown) {
        const msg =
          (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          "Failed to update department";
        toast.error(msg);
        throw error;
      }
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
    staffBreakdown,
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
