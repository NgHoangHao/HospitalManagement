"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  HospitalService,
  CreateServiceRequest,
  UpdateServiceRequest,
  ServiceStatusFilter,
  ServiceSortOption,
  ServiceSummaryStats,
  DepartmentDistributionItem,
} from "@/features/admin/types/service";
import { Department } from "@/features/admin/types/department";
import { serviceService } from "@/features/admin/services/service.service";
import { departmentService } from "@/features/admin/services/department.service";
import { toast } from "sonner";

export function useServices() {
  const [services, setServices] = useState<HospitalService[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters, sorting, and view state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ServiceStatusFilter>("ALL");
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("ALL");
  const [sortOption, setSortOption] = useState<ServiceSortOption>("price_desc");
  const [viewMode, setViewMode] = useState<"table" | "card">("table");

  // Load initial data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [servicesData, deptsData] = await Promise.all([
        serviceService.getAllServices(),
        departmentService.getDepartments().catch(() => [] as Department[]),
      ]);
      setServices(servicesData || []);
      setDepartments(deptsData || []);
    } catch (err: unknown) {
      console.error("Failed to load services:", err);
      setError("Failed to load services. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derive Summary Statistics
  const summaryStats = useMemo<ServiceSummaryStats>(() => {
    const total = services.length;
    const active = services.filter((s) => s.isActive).length;
    const inactive = total - active;
    const activePercentage = total > 0 ? Math.round((active / total) * 100) : 0;
    const totalRevenueSum = services.reduce((sum, s) => sum + Number(s.price || 0), 0);
    const averagePrice = total > 0 ? Math.round(totalRevenueSum / total) : 0;

    return {
      total,
      active,
      activePercentage,
      inactive,
      averagePrice,
    };
  }, [services]);

  // Derive Department Distribution
  const departmentDistribution = useMemo<DepartmentDistributionItem[]>(() => {
    const countMap = new Map<string, { name: string; count: number }>();

    // Seed with all known active departments
    departments.forEach((dept) => {
      countMap.set(dept.departmentId, {
        name: dept.departmentName,
        count: 0,
      });
    });

    // Count services per department
    services.forEach((s) => {
      const existing = countMap.get(s.departmentId);
      if (existing) {
        existing.count += 1;
      } else {
        countMap.set(s.departmentId, {
          name: s.departmentName || "Unassigned",
          count: 1,
        });
      }
    });

    const total = services.length;
    const result: DepartmentDistributionItem[] = [];

    countMap.forEach((val, id) => {
      result.push({
        departmentId: id,
        departmentName: val.name,
        count: val.count,
        percentage: total > 0 ? Math.round((val.count / total) * 100) : 0,
      });
    });

    // Sort descending by count
    return result.sort((a, b) => b.count - a.count);
  }, [services, departments]);

  // Derived Filtered & Sorted Services
  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return services
      .filter((s) => {
        // Search filter (name, description, department)
        if (query) {
          const matchName = s.serviceName?.toLowerCase().includes(query);
          const matchDesc = s.description?.toLowerCase().includes(query);
          const matchDept = s.departmentName?.toLowerCase().includes(query);
          if (!matchName && !matchDesc && !matchDept) return false;
        }

        // Status filter
        if (statusFilter === "ACTIVE" && !s.isActive) return false;
        if (statusFilter === "INACTIVE" && s.isActive) return false;

        // Department filter
        if (selectedDepartmentId !== "ALL" && s.departmentId !== selectedDepartmentId) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case "name_asc":
            return (a.serviceName || "").localeCompare(b.serviceName || "");
          case "price_desc":
            return Number(b.price || 0) - Number(a.price || 0);
          case "price_asc":
            return Number(a.price || 0) - Number(b.price || 0);
          case "dept_asc":
            return (a.departmentName || "").localeCompare(b.departmentName || "");
          case "updated_desc":
            return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
          default:
            return 0;
        }
      });
  }, [services, searchQuery, statusFilter, selectedDepartmentId, sortOption]);

  // Interactive toggle for department filter
  const toggleDepartmentFilter = useCallback((deptId: string) => {
    setSelectedDepartmentId((prev) => (prev === deptId ? "ALL" : deptId));
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setSelectedDepartmentId("ALL");
    setSortOption("price_desc");
  }, []);

  // ── Mutations ─────────────────────────────────────────────────────────────

  const createService = useCallback(
    async (data: CreateServiceRequest) => {
      try {
        const created = await serviceService.createService(data);
        // Find department name if not present
        if (!created.departmentName) {
          const dept = departments.find((d) => d.departmentId === created.departmentId);
          if (dept) created.departmentName = dept.departmentName;
        }
        setServices((prev) => [created, ...prev]);
        toast.success(`Service "${created.serviceName}" created successfully!`);
        return created;
      } catch (err: any) {
        const message = err.response?.data?.message || "Failed to create service";
        toast.error(message);
        throw err;
      }
    },
    [departments]
  );

  const updateService = useCallback(
    async (serviceId: string, data: UpdateServiceRequest) => {
      try {
        const updated = await serviceService.updateService(serviceId, data);
        if (!updated.departmentName) {
          const dept = departments.find((d) => d.departmentId === updated.departmentId);
          if (dept) updated.departmentName = dept.departmentName;
        }
        setServices((prev) =>
          prev.map((s) => (s.serviceId === serviceId ? updated : s))
        );
        toast.success(`Service "${updated.serviceName}" updated successfully!`);
        return updated;
      } catch (err: any) {
        const message = err.response?.data?.message || "Failed to update service";
        toast.error(message);
        throw err;
      }
    },
    [departments]
  );

  const deleteService = useCallback(async (serviceId: string) => {
    try {
      await serviceService.deleteService(serviceId);
      setServices((prev) => prev.filter((s) => s.serviceId !== serviceId));
      toast.success("Service deleted successfully!");
    } catch (err: any) {
      const message = err.response?.data?.message || "Failed to delete service";
      toast.error(message);
      throw err;
    }
  }, []);

  const toggleServiceStatus = useCallback(
    async (serviceId: string, currentStatus: boolean) => {
      const nextStatus = !currentStatus;
      // Optimistic update
      setServices((prev) =>
        prev.map((s) =>
          s.serviceId === serviceId
            ? { ...s, isActive: nextStatus, updatedAt: new Date().toISOString() }
            : s
        )
      );

      try {
        await serviceService.updateServiceStatus(serviceId, nextStatus);
        toast.success(
          `Service status updated to ${nextStatus ? "Active" : "Inactive"}`
        );
      } catch (err: any) {
        // Rollback on failure
        setServices((prev) =>
          prev.map((s) =>
            s.serviceId === serviceId ? { ...s, isActive: currentStatus } : s
          )
        );
        const message = err.response?.data?.message || "Failed to update service status";
        toast.error(message);
        throw err;
      }
    },
    []
  );

  return {
    services: filteredServices,
    rawServices: services,
    departments,
    loading,
    error,
    summaryStats,
    departmentDistribution,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    selectedDepartmentId,
    setSelectedDepartmentId,
    toggleDepartmentFilter,
    sortOption,
    setSortOption,
    viewMode,
    setViewMode,
    resetFilters,
    createService,
    updateService,
    deleteService,
    toggleServiceStatus,
    refresh: loadData,
  };
}
