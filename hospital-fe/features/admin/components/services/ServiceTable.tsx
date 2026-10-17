"use client";

import React, { useState } from "react";
import {
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Tag,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { HospitalService } from "@/features/admin/types/service";
import { formatVND } from "@/features/admin/services/payment.service";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ServiceTableProps {
  services: HospitalService[];
  loading: boolean;
  onEdit: (service: HospitalService) => void;
  onDelete: (service: HospitalService) => void;
  onToggleStatus: (serviceId: string, currentStatus: boolean) => Promise<void>;
  onResetFilters?: () => void;
}

// Department badge color generator based on department name
function getDepartmentBadgeClass(deptName: string = ""): string {
  const hash = deptName
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colors = [
    "bg-teal-50 text-teal-700 border-teal-200",
    "bg-blue-50 text-blue-700 border-blue-200",
    "bg-indigo-50 text-indigo-700 border-indigo-200",
    "bg-purple-50 text-purple-700 border-purple-200",
    "bg-amber-50 text-amber-700 border-amber-200",
    "bg-emerald-50 text-emerald-700 border-emerald-200",
    "bg-cyan-50 text-cyan-700 border-cyan-200",
  ];
  return colors[hash % colors.length];
}

export function ServiceTable({
  services,
  loading,
  onEdit,
  onDelete,
  onToggleStatus,
  onResetFilters,
}: ServiceTableProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggle = async (serviceId: string, currentStatus: boolean) => {
    setTogglingId(serviceId);
    try {
      await onToggleStatus(serviceId, currentStatus);
    } finally {
      setTogglingId(null);
    }
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return "—";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200/80 bg-white overflow-hidden shadow-xs">
        <div className="p-8 text-center">
          <Loader2 className="h-7 w-7 text-teal-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-500 font-medium">Loading clinical services...</p>
        </div>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200/80 bg-white p-12 text-center shadow-xs">
        <div className="h-12 w-12 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto mb-3">
          <AlertCircle className="h-6 w-6 text-gray-400" />
        </div>
        <h3 className="text-sm font-bold text-gray-900 mb-1">No services found</h3>
        <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
          There are no services matching your current search or filter criteria.
        </p>
        {onResetFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="rounded-xl text-xs"
          >
            Clear all filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <th className="py-3.5 px-4">Service Name</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Description</th>
              <th className="py-3.5 px-4">Standard Price</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Last Updated</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {services.map((service) => {
              const isToggling = togglingId === service.serviceId;
              const shortId = service.serviceId ? service.serviceId.slice(0, 8) : "";

              return (
                <tr
                  key={service.serviceId}
                  className="hover:bg-gray-50/60 transition-colors group"
                >
                  {/* Service Name & ID */}
                  <td className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 text-xs group-hover:text-teal-700 transition-colors">
                        {service.serviceName}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5">
                        ID: {shortId}
                      </span>
                    </div>
                  </td>

                  {/* Department Badge */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border",
                        getDepartmentBadgeClass(service.departmentName)
                      )}
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {service.departmentName || "General"}
                    </span>
                  </td>

                  {/* Description */}
                  <td className="py-3 px-4 max-w-xs">
                    <p
                      className="text-gray-500 line-clamp-2 text-xs"
                      title={service.description || "No description provided"}
                    >
                      {service.description || (
                        <span className="italic text-gray-400">No description</span>
                      )}
                    </p>
                  </td>

                  {/* Price */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-extrabold text-gray-900 text-xs">
                      {formatVND(Number(service.price || 0))}
                    </span>
                  </td>

                  {/* Status Toggle Switch / Badge */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleToggle(service.serviceId, service.isActive)}
                      disabled={isToggling}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border cursor-pointer",
                        service.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200",
                        isToggling && "opacity-50 cursor-wait"
                      )}
                      title={`Click to ${service.isActive ? "deactivate" : "activate"}`}
                      aria-label={`Status: ${service.isActive ? "Active" : "Inactive"}`}
                    >
                      {isToggling ? (
                        <Loader2 className="h-3 w-3 animate-spin text-gray-500" />
                      ) : service.isActive ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3 w-3 text-gray-400" />
                      )}
                      <span>{service.isActive ? "Active" : "Inactive"}</span>
                    </button>
                  </td>

                  {/* Last Updated */}
                  <td className="py-3 px-4 whitespace-nowrap text-gray-500 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span>{formatDate(service.updatedAt || service.createdAt)}</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(service)}
                        className="h-7 w-7 text-gray-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg"
                        title="Edit service"
                        aria-label={`Edit ${service.serviceName}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(service)}
                        className="h-7 w-7 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete service"
                        aria-label={`Delete ${service.serviceName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
