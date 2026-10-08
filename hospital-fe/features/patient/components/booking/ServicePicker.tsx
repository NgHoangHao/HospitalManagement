"use client";

import React from "react";
import { MedicalService } from "@/features/patient/types";
import { Check, Clock, Sparkles } from "lucide-react";

interface ServicePickerProps {
  services: MedicalService[];
  selectedId: string;
  onSelect: (srv: MedicalService) => void;
}

export const ServicePicker: React.FC<ServicePickerProps> = ({
  services,
  selectedId,
  onSelect,
}) => {
  return (
    <div className="space-y-3">
      {services.map((srv) => {
        const isSelected = srv.id === selectedId;

        return (
          <button
            key={srv.id}
            type="button"
            onClick={() => onSelect(srv)}
            className={`w-full p-4 sm:p-5 rounded-2xl border text-left transition-all relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isSelected
                ? "border-teal-500 bg-teal-50/60 ring-2 ring-teal-500/20 shadow-sm"
                : "border-slate-200 bg-white hover:border-teal-300"
            }`}
          >
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">{srv.name}</h4>
                {srv.isPopular && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                    <Sparkles className="w-3 h-3" /> Popular
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">{srv.description}</p>
              <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Estimated duration: ~{srv.durationMinutes} mins</span>
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
              <div className="text-left sm:text-right">
                <span className="text-[11px] text-slate-400 block">Consultation Fee</span>
                <span className="text-base sm:text-lg font-black text-teal-700">
                  {srv.price.toLocaleString("en-US")} VND
                </span>
              </div>

              <div
                className={`mt-2 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  isSelected ? "bg-teal-600 text-white" : "border border-slate-300 bg-slate-50"
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
