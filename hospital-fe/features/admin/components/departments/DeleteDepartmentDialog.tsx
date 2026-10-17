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
import { AlertTriangle, Loader2 } from "lucide-react";
import { Department } from "@/features/admin/types/department";

interface DeleteDepartmentDialogProps {
  open: boolean;
  department: Department | null;
  onClose: () => void;
  onConfirm: (departmentId: string) => Promise<void>;
}

export function DeleteDepartmentDialog({
  open,
  department,
  onClose,
  onConfirm,
}: DeleteDepartmentDialogProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!department) return;
    setDeleting(true);
    try {
      await onConfirm(department.departmentId);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden border-0 shadow-xl">
        <div className="h-1.5 w-full bg-gradient-to-r  from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pb-6 pt-5">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 border border-red-100">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
              <DialogTitle className="text-base font-bold text-gray-900">
                Delete Department
              </DialogTitle>
            </div>
            <DialogDescription className="text-sm text-gray-500 leading-relaxed mt-1">
              Are you sure you want to delete{" "}
              <strong className="text-gray-800 font-semibold">
                &quot;{department?.departmentName}&quot;
              </strong>
              ? This action cannot be undone and will permanently remove all associated data.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-3 mt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl text-xs font-semibold border-gray-200"
              onClick={onClose}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={deleting}
              className="flex-1 h-10 rounded-xl text-xs font-semibold bg-primary hover:bg-primary/80 text-white"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
