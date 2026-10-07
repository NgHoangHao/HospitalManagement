"use client";

import React, { useState } from "react";
import { MapPin, Building2 } from "lucide-react";
import { Department } from "@/features/admin/types/department";
import { StaffAvatarGroup } from "./StaffAvatarGroup";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface DepartmentCardProps {
  department: Department;
  onClick?: () => void;
}

export function DepartmentCard({ department, onClick }: DepartmentCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs transition-all duration-200 hover:shadow-md hover:border-teal-300 cursor-pointer h-full"
      )}
    >
      {/* Top Image (Height 120px) */}
      <div className="relative h-[120px] w-full bg-teal-50/60 overflow-hidden shrink-0">
        {!imageError ? (
          <Image
            src={department.image}
            alt={department.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-500/10 to-teal-600/20 text-teal-700">
            <Building2 className="h-10 w-10 text-teal-600/60" />
          </div>
        )}

        {/* Location Pill Badge Overlay */}
        <div className="absolute top-2.5 left-2.5 max-w-[calc(100%-20px)]">
          <div className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-teal-700 shadow-xs border border-teal-100/60 truncate">
            <MapPin className="h-3 w-3 text-teal-600 shrink-0" aria-hidden="true" />
            <span className="truncate">{department.location}</span>
          </div>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
        <div>
          {/* Department Name */}
          <h3 className="text-sm font-bold text-gray-900 tracking-tight group-hover:text-teal-700 transition-colors">
            {department.name}
          </h3>

          {/* Description line-clamped */}
          <p className="mt-1.5 text-xs text-gray-500 leading-relaxed line-clamp-3 font-normal">
            {department.description}
          </p>
        </div>

        {/* Card Footer: Staff Avatars & Count */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
          <StaffAvatarGroup
            avatars={department.avatars}
            staffCount={department.staffCount}
          />
        </div>
      </div>
    </div>
  );
}
