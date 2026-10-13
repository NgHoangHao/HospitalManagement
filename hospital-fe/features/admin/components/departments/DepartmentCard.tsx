"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, XCircle, Pencil, Trash2 } from "lucide-react";
import { Department } from "@/features/admin/types/department";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface DepartmentCardProps {
  department: Department;
  onClick?: () => void;
  onEdit?: (department: Department) => void;
  onDelete?: (department: Department) => void;
}

export function DepartmentCard({
  department,
  onClick,
  onEdit,
  onDelete,
}: DepartmentCardProps) {
  const [imageError, setImageError] = useState(false);
  const isActive = department.status === "ACTIVE";

  const imageSource = () => {
    return "http://localhost:8080" + department.imageUrl;
  }
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs transition-all duration-200 hover:shadow-md hover:border-teal-300 h-full"
      )}
    >
      {/* Top Image */}
      <div
        className="relative h-[120px] w-full bg-teal-50/60 overflow-hidden shrink-0 cursor-pointer"
        onClick={onClick}
      >
        {department.imageUrl && !imageError ? (
          <Image
            src={imageSource()}
            alt={department.departmentName}
            fill
            unoptimized={true} // Bỏ qua proxy /_next/image, trình duyệt sẽ gọi thẳng http://localhost:8080/uploads/...
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-500/10 to-teal-600/20 text-teal-700">
            <Building2 className="h-10 w-10 text-teal-600/60" />
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-2.5 left-2.5 max-w-[calc(100%-20px)]">
          <div
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs border truncate",
              isActive
                ? "bg-emerald-50/95 text-emerald-700 border-emerald-100/60"
                : "bg-red-50/95 text-red-600 border-red-100/60"
            )}
          >
            {isActive ? (
              <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{department.status}</span>
          </div>
        </div>

        {/* Edit / Delete quick actions — visible on hover */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(department);
              }}
              aria-label="Edit department"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/95 shadow-sm border border-gray-200/60 text-gray-500 hover:text-teal-600 hover:border-teal-300 transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(department);
              }}
              aria-label="Delete department"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/95 shadow-sm border border-gray-200/60 text-gray-500 hover:text-red-600 hover:border-red-300 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Card Content Body */}
      <div
        className="flex flex-1 flex-col justify-between p-4 space-y-3 cursor-pointer"
        onClick={onClick}
      >
        <div>
          <h3 className="text-sm font-bold text-gray-900 tracking-tight group-hover:text-teal-700 transition-colors">
            {department.departmentName}
          </h3>
          <p className="mt-1.5 text-xs text-gray-500 leading-relaxed line-clamp-3 font-normal">
            {department.description || "No description provided."}
          </p>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[11px] text-gray-400">
            Created{" "}
            {new Date(department.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
          {/* Inline action row at bottom */}
          <div className="flex gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(department);
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-teal-600 hover:bg-teal-50 transition-colors"
              >
                <Pencil className="h-3 w-3" />
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(department);
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
