"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Building2, ChevronRight, FileSpreadsheet, Receipt, Stethoscope } from "lucide-react";
import { ImportEntity } from "@/features/admin/types/import";

interface ImportTypeDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (entity: ImportEntity) => void;
}

const IMPORT_OPTIONS: Array<{
  entity: ImportEntity;
  title: string;
  description: string;
  icon: React.ElementType;
  accent: string;
}> = [
  {
    entity: "doctors",
    title: "Doctors",
    description:
      "Bulk-create doctor accounts with specialty, license number, experience, and department.",
    icon: Stethoscope,
    accent: "bg-teal-50 border-teal-100 text-teal-600 dark:bg-teal-950/40 dark:border-teal-800 dark:text-teal-300",
  },
  {
    entity: "cashiers",
    title: "Cashiers",
    description:
      "Bulk-create cashier accounts with employee codes and optional avatar URLs.",
    icon: Receipt,
    accent: "bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300",
  },
  {
    entity: "department-managers",
    title: "Department Managers",
    description:
      "Bulk-create department manager accounts and assign each to an existing department.",
    icon: Building2,
    accent: "bg-sky-50 border-sky-100 text-sky-600 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-300",
  },
];

export function ImportTypeDialog({
  open,
  onClose,
  onSelect,
}: ImportTypeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pt-5 pb-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 border border-teal-100">
                <FileSpreadsheet className="h-5 w-5 text-teal-600" />
              </div>
              <DialogTitle className="text-base font-extrabold text-foreground tracking-tight">
                Select Data Type to Import
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              Choose which user role you want to bulk-import from an Excel (.xlsx) file.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5">
            {IMPORT_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.entity}
                  type="button"
                  onClick={() => onSelect(option.entity)}
                  className="w-full flex items-center gap-3.5 rounded-2xl border border-border bg-card p-3.5 text-left hover:border-primary/40 hover:bg-muted/40 transition-all cursor-pointer group"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${option.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {option.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {option.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
