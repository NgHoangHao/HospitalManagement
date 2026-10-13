"use client";

import React from "react";
import { Department } from "@/features/admin/types/department";
import { DepartmentCard } from "./DepartmentCard";

interface DepartmentGridProps {
  departments: Department[];
  onCardClick?: (id: string) => void;
  onEdit?: (department: Department) => void;
  onDelete?: (department: Department) => void;
}

export function DepartmentGrid({
  departments,
  onCardClick,
  onEdit,
  onDelete,
}: DepartmentGridProps) {
  if (departments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center my-4">
        <p className="text-sm font-semibold text-gray-700">No departments found</p>
        <p className="text-xs text-gray-400 mt-1">
          Try adjusting your search terms or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      {departments.map((dept) => (
        <DepartmentCard
          key={dept.departmentId}
          department={dept}
          onClick={() => onCardClick?.(dept.departmentId)}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
