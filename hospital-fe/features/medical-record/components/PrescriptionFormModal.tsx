"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PrescriptionEntry, PrescriptionPayload } from "../types";

interface PrescriptionRow {
  medicineName: string;
  quantity: number;
  instruction: string;
}

interface PrescriptionFormModalProps {
  open: boolean;
  recordId: string;
  initialItems: PrescriptionEntry[];
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: PrescriptionPayload) => void;
}

const EMPTY_ROW: PrescriptionRow = {
  medicineName: "",
  quantity: 1,
  instruction: "",
};

const inputClass =
  "w-full rounded-xl border border-border bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/20";

export function PrescriptionFormModal({
  open,
  recordId,
  initialItems,
  pending = false,
  onOpenChange,
  onSubmit,
}: PrescriptionFormModalProps) {
  const [rows, setRows] = useState<PrescriptionRow[]>([{ ...EMPTY_ROW }]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialItems.length > 0) {
      setRows(
        initialItems.map((item) => ({
          medicineName: item.medicineName,
          quantity: item.quantity > 0 ? item.quantity : 1,
          instruction: item.instruction ?? "",
        }))
      );
    } else {
      setRows([{ ...EMPTY_ROW }]);
    }
    setError(null);
  }, [open, initialItems]);

  const updateRow = (index: number, patch: Partial<PrescriptionRow>) => {
    setError(null);
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const handleSubmit = () => {
    const cleaned = rows
      .map((row) => ({
        medicineName: row.medicineName.trim(),
        quantity: Number.isFinite(row.quantity) && row.quantity >= 1 ? Math.floor(row.quantity) : 1,
        instruction: row.instruction.trim() || undefined,
      }))
      .filter((row) => row.medicineName.length > 0);

    if (cleaned.length === 0) {
      setError("Please enter at least one medicine name.");
      return;
    }

    onSubmit({
      medicalId: recordId,
      prescriptionDetail: cleaned,
    });
  };

  const isEdit = initialItems.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit prescription" : "Add prescription"}</DialogTitle>
          <DialogDescription>
            Enter medicine names, quantities, and dosage instructions for this medical record.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Medicines ({rows.length})
            </h4>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => setRows((prev) => [...prev, { ...EMPTY_ROW }])}
            >
              <Plus /> Add medicine
            </Button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-xs">
              <thead className="bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 text-left font-semibold">Medicine Name *</th>
                  <th className="w-24 px-2 py-2 text-left font-semibold">Qty *</th>
                  <th className="px-2 py-2 text-left font-semibold">Instructions</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row, index) => (
                  <tr key={index}>
                    <td className="p-1.5">
                      <input
                        className={inputClass}
                        value={row.medicineName}
                        onChange={(e) => updateRow(index, { medicineName: e.target.value })}
                        placeholder="Paracetamol 500mg"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        min={1}
                        className={inputClass}
                        value={row.quantity}
                        onChange={(e) =>
                          updateRow(index, {
                            quantity: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        className={inputClass}
                        value={row.instruction}
                        onChange={(e) => updateRow(index, { instruction: e.target.value })}
                        placeholder="1 tablet x 2 times/day after meals"
                      />
                    </td>
                    <td className="p-1.5">
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        disabled={rows.length === 1}
                        onClick={() =>
                          setRows((prev) => prev.filter((_, i) => i !== index))
                        }
                        aria-label="Remove medicine row"
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {isEdit ? "Save prescription" : "Add prescription"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
