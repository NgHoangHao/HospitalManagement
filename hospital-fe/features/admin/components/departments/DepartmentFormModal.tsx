"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, ImagePlus, Loader2, X } from "lucide-react";
import { Department, DepartmentRequest } from "@/features/admin/types/department";
import { cn } from "@/lib/utils";

interface DepartmentFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Pass a department to edit; undefined = create mode */
  department?: Department | null;
  onSubmit: (data: DepartmentRequest) => Promise<void>;
}

const DEFAULT_FORM: DepartmentRequest = {
  departmentName: "",
  description: "",
  status: "ACTIVE",
  imageUrl: null,
};

export function DepartmentFormModal({
  open,
  onClose,
  department,
  onSubmit,
}: DepartmentFormModalProps) {
  const isEdit = !!department;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<DepartmentRequest>(DEFAULT_FORM);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof DepartmentRequest, string>>>({});


  // Populate form when editing
  useEffect(() => {
    if (open) {
      if (department) {
        setForm({
          departmentName: department.departmentName,
          description: department.description,
          status: department.status,
          imageUrl: null,
        });
        setImagePreview(department.imageUrl ?? null);
      } else {
        setForm(DEFAULT_FORM);
        setImagePreview(null);
      }
      setErrors({});
    }
    if (department?.imageUrl) {
      setImagePreview("http://localhost:8080" + department?.imageUrl);
    }
  }, [open, department]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, imageUrl: file }));
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (!form.departmentName.trim()) next.departmentName = "Department name is required.";
    if (form.departmentName.trim().length > 100)
      next.departmentName = "Name must be ≤ 100 characters.";
    if (form.description.trim().length > 500)
      next.description = "Description must be ≤ 500 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (error) {
      console.log(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[480px] p-0 overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 border border-teal-100">
              <Building2 className="h-5 w-5 text-teal-600" />
            </div>
            <div>
              <SheetTitle className="text-base font-bold text-gray-900">
                {isEdit ? "Edit Department" : "Add Department"}
              </SheetTitle>
              <SheetDescription className="text-xs text-gray-500 mt-0.5">
                {isEdit
                  ? "Update department information below."
                  : "Fill in the details to create a new department."}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col px-6 py-5 space-y-5">
          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              Department Image
              <span className="ml-1 text-gray-400 font-normal">(optional)</span>
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative w-full h-36 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 overflow-hidden cursor-pointer transition-all hover:border-teal-400 hover:bg-teal-50/30 group",
              )}
            >
              {imagePreview ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">Change Image</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImagePreview(null);
                      setForm((p) => ({ ...p, imageUrl: null }));
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="absolute top-2 right-2 h-6 w-6 rounded-full bg-white/90 shadow flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400 group-hover:text-teal-500 transition-colors">
                  <ImagePlus className="h-7 w-7" />
                  <span className="text-xs font-medium">Click to upload image</span>
                  <span className="text-[11px] text-gray-400">PNG, JPG up to 5MB</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          {/* Department Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5" htmlFor="dept-name">
              Department Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="dept-name"
              placeholder="e.g. Cardiology"
              value={form.departmentName}
              onChange={(e) => {
                setForm((p) => ({ ...p, departmentName: e.target.value }));
                if (errors.departmentName) setErrors((p) => ({ ...p, departmentName: undefined }));
              }}
              className={cn(
                "h-10 rounded-xl text-sm border-gray-200 focus-visible:ring-teal-500",
                errors.departmentName && "border-red-400 focus-visible:ring-red-400"
              )}
            />
            {errors.departmentName && (
              <p className="mt-1 text-[11px] text-red-500">{errors.departmentName}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5" htmlFor="dept-desc">
              Description
              <span className="ml-1 text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="dept-desc"
              rows={4}
              placeholder="Describe the department's purpose and specialties..."
              value={form.description}
              onChange={(e) => {
                setForm((p) => ({ ...p, description: e.target.value }));
                if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
              }}
              className={cn(
                "w-full resize-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all",
                errors.description && "border-red-400 focus:ring-red-400"
              )}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.description ? (
                <p className="text-[11px] text-red-500">{errors.description}</p>
              ) : (
                <span />
              )}
              <span className="text-[11px] text-gray-400">{form.description.length}/500</span>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {(["ACTIVE", "INACTIVE"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, status: s }))}
                  className={cn(
                    "flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold transition-all",
                    form.status === s
                      ? s === "ACTIVE"
                        ? "bg-emerald-50 border-emerald-400 text-emerald-700"
                        : "bg-red-50 border-red-400 text-red-600"
                      : "bg-white border-gray-200 text-gray-500 hover:bg-gray-50"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      form.status === s
                        ? s === "ACTIVE"
                          ? "bg-emerald-500"
                          : "bg-red-400"
                        : "bg-gray-300"
                    )}
                  />
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl text-xs font-semibold border-gray-200"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 h-10 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  {isEdit ? "Saving…" : "Creating…"}
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Department"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
