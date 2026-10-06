"use client";

import React from "react";
import { Doctor } from "@/features/patient/types";
import { Star, Check, MapPin, Calendar } from "lucide-react";

interface DoctorPickerProps {
  doctors: Doctor[];
  selectedId: string;
  onSelect: (doc: Doctor) => void;
}

export const DoctorPicker: React.FC<DoctorPickerProps> = ({
  doctors,
  selectedId,
  onSelect,
}) => {
  if (doctors.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
        No doctors currently available in this department. Please select another department.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {doctors.map((doc) => {
        const isSelected = doc.id === selectedId;

        return (
          <button
            key={doc.id}
            type="button"
            onClick={() => onSelect(doc)}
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

            <div className="flex items-start gap-4">
              <img
                src={doc.avatar}
                alt={doc.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm flex-shrink-0"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{doc.rating}</span>
                  <span className="text-slate-400 font-normal">({doc.reviewCount} reviews)</span>
                </div>
                <h4 className="font-bold text-slate-900 text-base">
                  {doc.title} {doc.name}
                </h4>
                <p className="text-xs text-teal-700 font-medium">{doc.departmentName}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>Clinic Room: <strong>{doc.roomNumber}</strong></span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100 line-clamp-2">
              {doc.bio}
            </p>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{doc.availableDays.join(", ")}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Consultation Fee</span>
                <span className="font-bold text-teal-700 text-sm">
                  {doc.consultationFee.toLocaleString("en-US")} VND
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
