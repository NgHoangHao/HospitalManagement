"use client";

import React, { useState } from "react";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { ExcelImportDialog } from "@/features/admin/components/imports/ExcelImportDialog";
import { IMPORT_SPECS } from "@/features/admin/services/import.service";
import { ImportEntity } from "@/features/admin/types/import";
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  FileUp,
  Receipt,
  Stethoscope,
} from "lucide-react";

const CARDS: Array<{
  entity: ImportEntity;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  accent: string;
}> = [
  {
    entity: "doctors",
    title: "Doctors",
    subtitle:
      "Bulk-create doctor accounts with specialty, license number, monthly target hours, and department.",
    icon: Stethoscope,
    accent: "bg-teal-50 border-teal-100 text-teal-600",
  },
  {
    entity: "cashiers",
    title: "Cashiers",
    subtitle:
      "Bulk-create cashier accounts from a spreadsheet, including employee codes and avatars.",
    icon: Receipt,
    accent: "bg-emerald-50 border-emerald-100 text-emerald-600",
  },
  {
    entity: "department-managers",
    title: "Department Managers",
    subtitle:
      "Bulk-create department manager accounts and assign each one to an existing department.",
    icon: Building2,
    accent: "bg-sky-50 border-sky-100 text-sky-600",
  },
];

export function StaffImportPage() {
  const [activeEntity, setActiveEntity] = useState<ImportEntity | null>(null);
  const [completed, setCompleted] = useState<ImportEntity[]>([]);

  return (
    <AdminPageShell>
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
          <FileSpreadsheet className="h-6 w-6 text-primary" />
          <span>Staff Data Import</span>
        </h1>
        <p className="text-xs text-gray-500 font-medium mt-1">
          Create staff accounts in bulk from an Excel (.xlsx) file. Every upload
          is validated before any record is saved.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {CARDS.map((card) => {
          const spec = IMPORT_SPECS[card.entity];
          const Icon = card.icon;
          const isDone = completed.includes(card.entity);

          return (
            <div
              key={card.entity}
              className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold text-gray-900">
                      {card.title}
                    </h2>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Imported
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {card.subtitle}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50/80 p-3">
                <span className="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                  Expected columns
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {spec.columns.map((column, index) => (
                    <span
                      key={`${card.entity}-${column.name}-${index}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-700"
                      title={column.description}
                    >
                      <span className="text-gray-400 font-mono">
                        {index + 1}
                      </span>
                      {column.name}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setActiveEntity(card.entity)}
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-white shadow-xs hover:bg-primary/90 transition-colors"
              >
                <FileUp className="h-4 w-4" />
                <span>Import from Excel</span>
              </button>
            </div>
          );
        })}
      </div>

      {activeEntity && (
        <ExcelImportDialog
          open={!!activeEntity}
          entity={activeEntity}
          onClose={() => setActiveEntity(null)}
          onSuccess={() =>
            setCompleted((current) =>
              activeEntity && !current.includes(activeEntity)
                ? [...current, activeEntity]
                : current
            )
          }
        />
      )}
    </AdminPageShell>
  );
}

export default StaffImportPage;
