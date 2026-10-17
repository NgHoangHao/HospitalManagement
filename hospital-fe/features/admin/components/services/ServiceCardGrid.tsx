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
  Banknote,
} from "lucide-react";
import { HospitalService } from "@/features/admin/types/service";
import { formatVND } from "@/features/admin/services/payment.service";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ServiceCardGridProps {
  services: HospitalService[];
  loading: boolean;
  onEdit: (service: HospitalService) => void;
  onDelete: (service: HospitalService) => void;
  onToggleStatus: (serviceId: string, currentStatus: boolean) => Promise<void>;
  onResetFilters?: () => void;
}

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

export function ServiceCardGrid({
  services,
  loading,
  onEdit,
  onDelete,
  onToggleStatus,
  onResetFilters,
}: ServiceCardGridProps) {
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-44 rounded-2xl border border-gray-200/80 bg-white p-5 animate-pulse"
          />
        ))}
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {services.map((service) => {
        const isToggling = togglingId === service.serviceId;
        const shortId = service.serviceId ? service.serviceId.slice(0, 8) : "";

        return (
          <div
            key={service.serviceId}
            className="group flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs hover:shadow-md hover:border-teal-300 transition-all"
          >
            <div>
              {/* Card Top: Department & Status */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border",
                    getDepartmentBadgeClass(service.departmentName)
                  )}
                >
                  <Tag className="h-2.5 w-2.5" />
                  {service.departmentName || "General"}
                </span>

                <button
                  type="button"
                  onClick={() => handleToggle(service.serviceId, service.isActive)}
                  disabled={isToggling}
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all border cursor-pointer",
                    service.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                      : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200",
                    isToggling && "opacity-50 cursor-wait"
                  )}
                  title={`Click to ${service.isActive ? "deactivate" : "activate"}`}
                >
                  {isToggling ? (
                    <Loader2 className="h-2.5 w-2.5 animate-spin text-gray-500" />
                  ) : service.isActive ? (
                    <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" />
                  ) : (
                    <XCircle className="h-2.5 w-2.5 text-gray-400" />
                  )}
                  <span>{service.isActive ? "Active" : "Inactive"}</span>
                </button>
              </div>

              {/* Service Title & Code */}
              <div className="mb-2">
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                  {service.serviceName}
                </h4>
                <p className="text-[10px] font-mono text-gray-400 mt-0.5">
                  ID: {shortId}
                </p>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-500 line-clamp-3 mb-4 leading-relaxed">
                {service.description || (
                  <span className="italic text-gray-400">No description provided</span>
                )}
              </p>
            </div>

            {/* Card Bottom: Price, Updated, Actions */}
            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Banknote className="h-3.5 w-3.5 text-teal-600" />
                  <span className="text-sm font-extrabold text-gray-900">
                    {formatVND(Number(service.price || 0))}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[11px] text-gray-400">
                  <Clock className="h-3 w-3" />
                  <span>{formatDate(service.updatedAt || service.createdAt)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(service)}
                  className="h-8 px-3 rounded-xl text-xs font-semibold border-gray-200 text-gray-700 hover:text-teal-700 hover:bg-teal-50"
                >
                  <Edit2 className="h-3.5 w-3.5 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete(service)}
                  className="h-8 px-3 rounded-xl text-xs font-semibold border-gray-200 text-gray-700 hover:text-red-700 hover:bg-red-50 hover:border-red-200"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1 text-red-500" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
