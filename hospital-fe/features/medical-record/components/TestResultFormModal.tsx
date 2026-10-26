"use client";

import { useState } from "react";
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
import {
  TEST_TYPES,
  TestResult,
  TestResultCreatePayload,
  TestResultItemFlag,
  TestResultItemPayload,
  TestResultUpdatePayload,
} from "../types";

interface TestResultFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  recordId: string;
  testResult?: TestResult | null;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (payload: TestResultCreatePayload) => void;
  onUpdate: (payload: TestResultUpdatePayload) => void;
}

const FLAGS: TestResultItemFlag[] = ["NORMAL", "HIGH", "LOW", "ABNORMAL", "UNKNOWN"];

const EMPTY_ITEM: TestResultItemPayload = {
  name: "",
  value: "",
  unit: "",
  referenceRange: "",
  flag: "NORMAL",
};

interface FormState {
  testType: string;
  testName: string;
  testDate: string;
  interpretation: string;
  reason: string;
  items: TestResultItemPayload[];
}

function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function toIso(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function buildInitialForm(mode: "create" | "edit", testResult?: TestResult | null): FormState {
  if (mode === "edit" && testResult) {
    return {
      testType: testResult.testType || "OTHER",
      testName: testResult.testName || "",
      testDate: toDateTimeLocal(testResult.testDate),
      interpretation: testResult.interpretation || "",
      reason: "",
      items:
        testResult.items.length > 0
          ? testResult.items.map((item) => ({
              name: item.name,
              value: item.value ?? "",
              unit: item.unit ?? "",
              referenceRange: item.referenceRange ?? "",
              flag: item.flag ?? "UNKNOWN",
            }))
          : [{ ...EMPTY_ITEM }],
    };
  }
  return {
    testType: "CBC",
    testName: "",
    testDate: "",
    interpretation: "",
    reason: "",
    items: [{ ...EMPTY_ITEM }],
  };
}

const inputClass =
  "w-full rounded-xl border border-border bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/20";

export function TestResultFormModal({
  open,
  mode,
  recordId,
  testResult,
  pending = false,
  onOpenChange,
  onCreate,
  onUpdate,
}: TestResultFormModalProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialForm(mode, testResult));
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setForm(buildInitialForm(mode, testResult));
      setError(null);
    }
    onOpenChange(next);
  };

  const updateItem = (index: number, patch: Partial<TestResultItemPayload>) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const handleSubmit = () => {
    const cleaned = form.items
      .map((item) => ({ ...item, name: item.name.trim() }))
      .filter((item) => item.name.length > 0);

    if (!form.testName.trim()) {
      setError("Test name is required.");
      return;
    }
    if (cleaned.length === 0) {
      setError("Add at least one indicator.");
      return;
    }

    if (mode === "create") {
      onCreate({
        medicalRecordId: recordId,
        testType: form.testType,
        testName: form.testName.trim(),
        testDate: toIso(form.testDate),
        interpretation: form.interpretation.trim() || undefined,
        items: cleaned,
      });
      return;
    }

    onUpdate({
      medicalRecordId: recordId,
      testType: form.testType,
      testName: form.testName.trim(),
      testDate: toIso(form.testDate),
      interpretation: form.interpretation.trim() || undefined,
      items: cleaned,
      reason: form.reason.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "New test result" : "Edit test result"}</DialogTitle>
          <DialogDescription>
            Enter one row per indicator. The server records who performed the entry.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Test type</label>
            <select
              className={inputClass}
              value={form.testType}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, testType: event.target.value }))
              }
            >
              {TEST_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Test name *</label>
            <input
              className={inputClass}
              value={form.testName}
              onChange={(event) => setForm((prev) => ({ ...prev, testName: event.target.value }))}
              placeholder="Complete Blood Count"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Test date</label>
            <input
              type="datetime-local"
              className={inputClass}
              value={form.testDate}
              onChange={(event) => setForm((prev) => ({ ...prev, testDate: event.target.value }))}
            />
          </div>
          {mode === "edit" && (
            <div>
              <label className="mb-1 block text-xs font-semibold">Reason for change</label>
              <input
                className={inputClass}
                value={form.reason}
                onChange={(event) => setForm((prev) => ({ ...prev, reason: event.target.value }))}
                placeholder="Typo in the value"
              />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Interpretation</label>
            <textarea
              rows={2}
              className={inputClass}
              value={form.interpretation}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, interpretation: event.target.value }))
              }
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Indicators ({form.items.length})
            </h4>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                setForm((prev) => ({ ...prev, items: [...prev.items, { ...EMPTY_ITEM }] }))
              }
            >
              <Plus /> Add row
            </Button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-xs">
              <thead className="bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 text-left font-semibold">Indicator</th>
                  <th className="px-2 py-2 text-left font-semibold">Value</th>
                  <th className="px-2 py-2 text-left font-semibold">Unit</th>
                  <th className="px-2 py-2 text-left font-semibold">Reference</th>
                  <th className="px-2 py-2 text-left font-semibold">Flag</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {form.items.map((item, index) => (
                  <tr key={index}>
                    <td className="p-1.5">
                      <input
                        className={inputClass}
                        value={item.name}
                        onChange={(e) => updateItem(index, { name: e.target.value })}
                        placeholder="Hemoglobin"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        className={inputClass}
                        value={item.value ?? ""}
                        onChange={(e) => updateItem(index, { value: e.target.value })}
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        className={inputClass}
                        value={item.unit ?? ""}
                        onChange={(e) => updateItem(index, { unit: e.target.value })}
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        className={inputClass}
                        value={item.referenceRange ?? ""}
                        onChange={(e) => updateItem(index, { referenceRange: e.target.value })}
                      />
                    </td>
                    <td className="p-1.5">
                      <select
                        className={inputClass}
                        value={item.flag ?? "UNKNOWN"}
                        onChange={(e) =>
                          updateItem(index, { flag: e.target.value as TestResultItemFlag })
                        }
                      >
                        {FLAGS.map((flag) => (
                          <option key={flag} value={flag}>
                            {flag}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-1.5">
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={form.items.length === 1}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            items: prev.items.filter((_, i) => i !== index),
                          }))
                        }
                        aria-label="Remove row"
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
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={pending}>
            {pending && <Loader2 className="animate-spin" />}
            {mode === "create" ? "Create result" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
