"use client";

import React from "react";
import { Department } from "@/features/patient/types";
import {
  HeartPulse,
  Ear,
  Smile,
  Stethoscope,
  Sparkles,
  Eye,
  Check,
} from "lucide-react";

interface DepartmentPickerProps {
  departments: Department[];
  selectedId: string;
  onSelect: (dept: Department) => void;
}

const iconMap: Record<string, React.ElementType> = {
  HeartPulse,
  Ear,
  Smile,
  Stethoscope,
  Sparkles,
  Eye,
};

export const DepartmentPicker: React.FC<DepartmentPickerProps> = ({
  departments,
  selectedId,
  onSelect,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {departments.map((dept) => {
        const IconComponent = iconMap[dept.iconName] || Stethoscope;
        const isSelected = dept.id === selectedId;

        return (
          <button
            key={dept.id}
            type="button"
            onClick={() => onSelect(dept)}
            className={`p-5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
              isSelected
                ? "border-teal-500 bg-teal-50/60 ring-2 ring-teal-500/20 shadow-md"
                : "border-slate-200 bg-white hover:border-teal-300 hover:shadow-xs"
            }`}
          >
            {isSelected && (
              <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            )}

            <div>
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                  isSelected
                    ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <IconComponent className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{dept.name}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{dept.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>{dept.floor}</span>
              <span className="font-semibold text-teal-700">{dept.activeDoctorsCount} Doctors</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
