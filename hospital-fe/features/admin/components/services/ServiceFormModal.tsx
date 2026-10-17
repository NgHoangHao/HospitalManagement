"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  HospitalService,
  CreateServiceRequest,
  UpdateServiceRequest,
} from "@/features/admin/types/service";
import { Department } from "@/features/admin/types/department";
import { formatVND } from "@/features/admin/services/payment.service";
import { Loader2, Sparkles, Building2, Tag, DollarSign, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ServiceFormModalProps {
  open: boolean;
  onClose: () => void;
  service?: HospitalService | null;
  departments: Department[];
  onSubmit: (data: CreateServiceRequest | UpdateServiceRequest) => Promise<void>;
}

interface FormState {
  serviceName: string;
  departmentId: string;
  description: string;
  price: string;
  isActive: boolean;
}

const DEFAULT_FORM: FormState = {
  serviceName: "",
  departmentId: "",
  description: "",
  price: "",
  isActive: true,
};

export function ServiceFormModal({
  open,
  onClose,
  service,
  departments,
  onSubmit,
}: ServiceFormModalProps) {
  const isEdit = !!service;
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (service) {
        setForm({
          serviceName: service.serviceName || "",
          departmentId: service.departmentId || "",
          description: service.description || "",
          price: service.price !== undefined ? String(service.price) : "",
          isActive: service.isActive ?? true,
        });
      } else {
        // setForm({
        //   ...DEFAULT_FORM,
        //   departmentId: departments[0]?.departmentId || "",
        // });
      }
      setErrors({});
    }
  }, [open, service, departments]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    const trimmedName = form.serviceName.trim();
    if (!trimmedName) {
      nextErrors.serviceName = "Service name is required.";
    } else if (trimmedName.length > 255) {
      nextErrors.serviceName = "Service name must not exceed 255 characters.";
    }

    if (!form.departmentId) {
      nextErrors.departmentId = "Department selection is required.";
    }

    if (form.description && form.description.length > 255) {
      nextErrors.description = "Description must not exceed 255 characters.";
    }

    if (!form.price || form.price.trim() === "") {
      nextErrors.price = "Price is required.";
    } else {
      const parsedPrice = Number(form.price);
      if (isNaN(parsedPrice)) {
        nextErrors.price = "Price must be a valid number.";
      } else if (parsedPrice < 0) {
        nextErrors.price = "Price cannot be negative.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload: CreateServiceRequest | UpdateServiceRequest = {
        serviceName: form.serviceName.trim(),
        departmentId: form.departmentId,
        description: form.description.trim() || undefined,
        price: Number(form.price),
        isActive: form.isActive,
      };
      await onSubmit(payload);
      setForm({
        serviceName: "",
        departmentId: "",
        description: "",
        price: "",
        isActive: true,
      });
      onClose();
    } catch {
      // Toast error handled in caller
    } finally {
      setSubmitting(false);
    }
  };

  const numericPrice = !isNaN(Number(form.price)) && form.price.trim() !== "" ? Number(form.price) : 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && !submitting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        {/* Top Accent Strip */}
        <div className="h-2 w-full bg-gradient-to-r from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pt-5 pb-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 border border-teal-100">
                <Sparkles className="h-4 w-4 text-teal-600" />
              </div>
              <DialogTitle className="text-lg font-extrabold text-gray-900 tracking-tight">
                {isEdit ? "Edit Clinical Service" : "Create New Clinical Service"}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-gray-500">
              {isEdit
                ? "Update pricing, description, or assigned department for this hospital service."
                : "Register a new clinical procedure or medical service into the hospital catalog."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Service Name */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-teal-600" />
                  Service Name <span className="text-red-500">*</span>
                </label>
                <span
                  className={cn(
                    "text-[10px]",
                    form.serviceName.length > 255 ? "text-red-500 font-bold" : "text-gray-400"
                  )}
                >
                  {form.serviceName.length}/255
                </span>
              </div>
              <Input
                placeholder="e.g. General Consultation, Complete Blood Count, MRI Brain Scan"
                value={form.serviceName}
                onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                className={cn(
                  "h-10 text-xs rounded-xl border-gray-200 focus-visible:ring-teal-500",
                  errors.serviceName && "border-red-400 focus-visible:ring-red-400"
                )}
                disabled={submitting}
              />
              {errors.serviceName && (
                <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.serviceName}</p>
              )}
            </div>

            {/* Department Selection */}
            <div>
              <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-1.5">
                <Building2 className="h-3.5 w-3.5 text-teal-600" />
                Department <span className="text-red-500">*</span>
              </label>
              <Select
                value={form.departmentId}
                onValueChange={(val) => {
                  if (val) setForm({ ...form, departmentId: val });
                }}
                disabled={submitting}
              >
                <SelectTrigger
                  className={cn(
                    "w-full h-10 px-3 text-xs rounded-xl border border-gray-200 bg-white text-gray-800 focus:ring-teal-500 shadow-xs",
                    errors.departmentId && "border-red-400 focus:ring-red-400"
                  )}
                >
                  <SelectValue placeholder="Select Department">
                    {form.departmentId == "" ? "Select Department" : departments.find((dept) => dept.departmentId === form.departmentId)?.departmentName}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-200">
                  <SelectItem value="" className="text-xs">Select Department</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem
                      key={dept.departmentId}
                      value={dept.departmentId}
                      className="text-xs"
                    >
                      {dept.departmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.departmentId && (
                <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.departmentId}</p>
              )}
            </div>

            {/* Price & Currency Preview */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5 text-teal-600" />
                  Standard Price (VND) <span className="text-red-500">*</span>
                </label>
                {numericPrice >= 0 && (
                  <span className="text-[11px] font-bold text-teal-700">
                    Preview: {formatVND(numericPrice)}
                  </span>
                )}
              </div>
              <Input
                type="number"
                min="0"
                step="1000"
                placeholder="e.g. 150000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={cn(
                  "h-10 text-xs rounded-xl border-gray-200 focus-visible:ring-teal-500 font-mono",
                  errors.price && "border-red-400 focus-visible:ring-red-400"
                )}
                disabled={submitting}
              />
              {errors.price && (
                <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.price}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-teal-600" />
                  Description (Optional)
                </label>
                <span
                  className={cn(
                    "text-[10px]",
                    form.description.length > 255 ? "text-red-500 font-bold" : "text-gray-400"
                  )}
                >
                  {form.description.length}/255
                </span>
              </div>
              <textarea
                rows={3}
                placeholder="Detailed clinical instructions, pre-requisites, or procedure overview..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={cn(
                  "w-full p-3 text-xs rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none shadow-xs",
                  errors.description && "border-red-400 focus:ring-red-400"
                )}
                disabled={submitting}
              />
              {errors.description && (
                <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.description}</p>
              )}
            </div>

            {/* Active Status Switch */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 bg-gray-50/70">
              <div>
                <p className="text-xs font-bold text-gray-900">Service Active Status</p>
                <p className="text-[11px] text-gray-500">
                  When active, doctors & staff can schedule and bill this service.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setForm({ ...form, isActive: !form.isActive })}
                disabled={submitting}
                className={cn(
                  "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2",
                  form.isActive ? "bg-teal-600" : "bg-gray-300"
                )}
                role="switch"
                aria-checked={form.isActive}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs",
                    form.isActive ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 h-10 rounded-xl text-xs font-semibold border-gray-200 text-gray-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 h-10 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : isEdit ? (
                  "Update Service"
                ) : (
                  "Create Service"
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
