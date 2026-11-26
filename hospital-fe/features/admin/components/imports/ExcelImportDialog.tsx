"use client";

import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ImportEntity } from "@/features/admin/types/import";
import {
  EXCEL_MIME_TYPE,
  IMPORT_SPECS,
  importExcel,
  isExcelFile,
} from "@/features/admin/services/import.service";

interface ExcelImportDialogProps {
  open: boolean;
  entity: ImportEntity;
  onClose: () => void;
  onSuccess?: () => void;
}

function buildTemplateBlob(header: string[]): Blob {
  const csv = header.join(",");
  return new Blob(["\uFEFF" + csv + "\n"], { type: "text/csv;charset=utf-8;" });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ExcelImportDialog({
  open,
  entity,
  onClose,
  onSuccess,
}: ExcelImportDialogProps) {
  const spec = IMPORT_SPECS[entity];
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const reset = () => {
    setFile(null);
    setErrors([]);
    setSuccessMessage(null);
    setDragging(false);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    if (uploading) return;
    reset();
    onClose();
  };

  const selectFile = (candidate: File | null) => {
    setErrors([]);
    setSuccessMessage(null);
    if (!candidate) {
      setFile(null);
      return;
    }
    if (!isExcelFile(candidate)) {
      setFile(null);
      setErrors(["Please upload an Excel file (.xlsx)."]);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFile(candidate);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (uploading) return;
    selectFile(event.dataTransfer.files?.[0] ?? null);
  };

  const handleDownloadTemplate = () => {
    const blob = buildTemplateBlob(spec.columns.map((c) => c.name));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${entity}-import-template.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Template downloaded");
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setErrors([]);
    setSuccessMessage(null);

    const result = await importExcel(entity, file);
    setUploading(false);

    if (!result.ok) {
      setErrors(result.errors.length > 0 ? result.errors : [result.message]);
      toast.error("Import failed");
      return;
    }

    setSuccessMessage(result.message);
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
    toast.success(result.message);
    onSuccess?.();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-2xl rounded-3xl p-0 overflow-hidden border-0 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="h-2 w-full bg-gradient-to-r from-primary/60 via-secondary-foreground/80 to-secondary-foreground shrink-0" />

        <div className="px-6 pb-6 pt-5 overflow-y-auto">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 border border-teal-100">
                <FileSpreadsheet className="h-5 w-5 text-teal-600" />
              </div>
              <DialogTitle className="text-base font-extrabold text-gray-900 tracking-tight">
                {spec.title}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-gray-500 leading-relaxed mt-1">
              {spec.description}
            </DialogDescription>
          </DialogHeader>

          {/* Column reference */}
          <div className="rounded-2xl border border-gray-100 bg-gray-50/80 p-3.5 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                Expected columns
              </span>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800"
              >
                <Download className="h-3 w-3" />
                Download template
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {spec.columns.map((column, index) => (
                <span
                  key={`${column.name}-${index}`}
                  title={column.description}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-700"
                >
                  <span className="text-gray-400 font-mono">{index + 1}</span>
                  {column.name}
                  {column.type === "date" && (
                    <span className="text-[10px] text-teal-600 font-semibold">date</span>
                  )}
                </span>
              ))}
            </div>
            {spec.notes && spec.notes.length > 0 && (
              <ul className="mt-2.5 space-y-1 list-disc pl-4 text-[11px] text-gray-500">
                {spec.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !uploading && inputRef.current?.click()}
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors",
              uploading
                ? "cursor-not-allowed border-gray-200 bg-gray-50/60"
                : "cursor-pointer border-gray-200 bg-white hover:border-teal-300 hover:bg-teal-50/40",
              dragging && "border-teal-400 bg-teal-50/60"
            )}
            role="button"
            tabIndex={0}
            aria-label="Upload Excel file"
          >
            <input
              ref={inputRef}
              type="file"
              accept={`${EXCEL_MIME_TYPE},.xlsx`}
              className="hidden"
              disabled={uploading}
              onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
            />

            {file ? (
              <>
                <FileSpreadsheet className="h-8 w-8 text-teal-600" />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-900 max-w-[360px] truncate">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectFile(null);
                    }}
                    disabled={uploading}
                    className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                    aria-label="Remove selected file"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="text-[11px] text-gray-500">
                  {formatFileSize(file.size)} · click to choose another file
                </span>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-gray-400" />
                <span className="text-xs font-semibold text-gray-700">
                  Drag & drop your .xlsx file here
                </span>
                <span className="text-[11px] text-gray-500">
                  or click to browse · maximum 500 rows
                </span>
              </>
            )}
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="mt-4 rounded-2xl border border-red-100 bg-red-50/70 p-3.5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-xs font-bold text-red-700">
                  {errors.length === 1 ? "1 problem found" : `${errors.length} problems found`}
                </span>
              </div>
              <ul className="max-h-40 overflow-y-auto space-y-1 text-[11px] text-red-700/90 pl-1">
                {errors.map((error, index) => (
                  <li key={`${error}-${index}`} className="leading-relaxed">
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Success */}
          {successMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold text-emerald-700">
                {successMessage}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mt-5">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl text-xs font-semibold border-gray-200 text-gray-700"
              onClick={handleClose}
              disabled={uploading}
            >
              {successMessage ? "Close" : "Cancel"}
            </Button>
            <Button
              type="button"
              onClick={handleUpload}
              disabled={!file || uploading}
              className="flex-1 h-10 rounded-xl text-xs font-bold bg-primary hover:bg-primary/80 text-white shadow-xs"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Importing...
                </>
              ) : (
                "Start Import"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
