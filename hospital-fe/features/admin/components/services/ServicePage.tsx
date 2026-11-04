"use client";

import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import React, { useState } from "react";
import { ServiceStats } from "./ServiceStats";
import { DepartmentDistribution } from "./DepartmentDistribution";
import { ServiceToolbar } from "./ServiceToolbar";
import { ServiceTable } from "./ServiceTable";
import { ServiceCardGrid } from "./ServiceCardGrid";
import { ServiceFormModal } from "./ServiceFormModal";
import { DeleteServiceDialog } from "./DeleteServiceDialog";
import { useServices } from "@/features/admin/hooks/useServices";
import {
  HospitalService,
  CreateServiceRequest,
  UpdateServiceRequest,
} from "@/features/admin/types/service";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ServicePage() {

  // Form modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<HospitalService | null>(null);

  // Delete dialog state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingService, setDeletingService] = useState<HospitalService | null>(null);

  const {
    services,
    rawServices,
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
    refresh,
  } = useServices();

  // Handlers
  const handleOpenAdd = () => {
    setEditingService(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (service: HospitalService) => {
    setEditingService(service);
    setFormOpen(true);
  };

  const handleOpenDelete = (service: HospitalService) => {
    setDeletingService(service);
    setDeleteOpen(true);
  };

  const handleFormSubmit = async (
    data: CreateServiceRequest | UpdateServiceRequest
  ) => {
    if (editingService) {
      await updateService(editingService.serviceId, data as UpdateServiceRequest);
    } else {
      await createService(data as CreateServiceRequest);
    }
  };

  const handleDeleteConfirm = async (serviceId: string) => {
    await deleteService(serviceId);
  };

    return (
        <AdminPageShell>
          {/* Section 1: Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Hospital Services
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Manage clinical procedures, fee schedules, active statuses, and department catalog
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={loading}
              className="self-start sm:self-auto h-9 px-3 rounded-xl text-xs font-semibold border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center gap-1.5"
            >
              <RefreshCw className={cn("h-3.5 w-3.5 text-gray-500", loading && "animate-spin")} />
              <span>Refresh</span>
            </Button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 font-medium flex items-center justify-between">
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={refresh}
                className="h-7 text-xs text-red-700 hover:bg-red-100 rounded-lg"
              >
                Retry
              </Button>
            </div>
          )}

          {/* Section 2: Summary Stats */}
          <ServiceStats stats={summaryStats} loading={loading} />

          {/* Section 3: Department Distribution Panel */}
          <DepartmentDistribution
            distribution={departmentDistribution}
            selectedDepartmentId={selectedDepartmentId}
            onSelectDepartment={toggleDepartmentFilter}
            loading={loading}
          />

          {/* Section 4: Search, Filters, Sorting & View Toggle */}
          <ServiceToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            selectedDepartmentId={selectedDepartmentId}
            onDepartmentChange={setSelectedDepartmentId}
            departments={departments}
            sortOption={sortOption}
            onSortChange={setSortOption}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filteredCount={services.length}
            totalCount={rawServices.length}
            onResetFilters={resetFilters}
            onAddService={handleOpenAdd}
          />

          {/* Section 5: Table or Card Grid */}
          {viewMode === "table" ? (
            <ServiceTable
              services={services}
              loading={loading}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
              onToggleStatus={toggleServiceStatus}
              onResetFilters={resetFilters}
            />
          ) : (
            <ServiceCardGrid
              services={services}
              loading={loading}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
              onToggleStatus={toggleServiceStatus}
              onResetFilters={resetFilters}
            />
            )}

        <ServiceFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          service={editingService}
          departments={departments}
          onSubmit={handleFormSubmit}
        />

        {/* Delete Confirmation Dialog */}
        <DeleteServiceDialog
          open={deleteOpen}
          service={deletingService}
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDeleteConfirm}
        />
        </AdminPageShell>
    );
}