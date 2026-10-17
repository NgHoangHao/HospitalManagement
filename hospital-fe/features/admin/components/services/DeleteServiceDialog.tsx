"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2, Tag, Building2, Banknote } from "lucide-react";
import { HospitalService } from "@/features/admin/types/service";
import { formatVND } from "@/features/admin/services/payment.service";

interface DeleteServiceDialogProps {
  open: boolean;
  service: HospitalService | null;
  onClose: () => void;
  onConfirm: (serviceId: string) => Promise<void>;
}

export function DeleteServiceDialog({
  open,
  service,
  onClose,
  onConfirm,
}: DeleteServiceDialogProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!service) return;
    setDeleting(true);
    try {
      await onConfirm(service.serviceId);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && !deleting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r  from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pb-6 pt-5">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 border border-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <DialogTitle className="text-base font-extrabold text-gray-900 tracking-tight">
                Delete Service?
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-gray-500 leading-relaxed mt-1">
              Are you sure you want to delete this clinical service? This action is permanent and may affect historical service catalogs.
            </DialogDescription>
          </DialogHeader>

          {/* Service Details Card */}
          {service && (
            <div className="p-3.5 rounded-2xl border border-gray-100 bg-gray-50/80 mb-5 space-y-2">
              <div className="flex items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                <span className="text-xs font-bold text-gray-900 truncate">
                  {service.serviceName}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-600 pt-1 border-t border-gray-200/50">
                <div className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3 text-gray-400" />
                  <span>{service.departmentName || "General Department"}</span>
                </div>

                <div className="flex items-center gap-1 font-bold text-gray-900">
                  <Banknote className="h-3 w-3 text-teal-600" />
                  <span>{formatVND(Number(service.price || 0))}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl text-xs font-semibold border-gray-200 text-gray-700"
              onClick={onClose}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={deleting}
              className="flex-1 h-10 rounded-xl text-xs font-bold bg-primary hover:bg-primary/80 text-white shadow-xs"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Confirm Delete"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
