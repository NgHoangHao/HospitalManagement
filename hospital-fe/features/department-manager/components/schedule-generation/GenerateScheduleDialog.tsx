"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useGenerateSchedule } from "@/features/department-manager/hooks/useScheduleGenerations";
import { ScheduleGenerationItem } from "@/features/department-manager/types/schedule-generation";
import {
  formatPeriodLabel,
  getGenerationStatusMeta,
  MONTH_NAMES,
} from "./status-meta";

interface GenerateScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departmentName: string | null;
  existingGenerations: ScheduleGenerationItem[];
  onGenerated?: (item: ScheduleGenerationItem) => void;
}

const ACTIVE_STATUSES = new Set(["CREATED", "RUNNING", "GENERATED", "PUBLISHED"]);

function defaultNextPeriod(): { year: number; month: number } {
  const now = new Date();
  const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return {
    year: Math.max(2026, nextMonthDate.getFullYear()),
    month: nextMonthDate.getMonth() + 1,
  };
}

export function GenerateScheduleDialog({
  open,
  onOpenChange,
  departmentName,
  existingGenerations,
  onGenerated,
}: GenerateScheduleDialogProps) {
  const initial = useMemo(() => defaultNextPeriod(), []);
  const [year, setYear] = useState<number>(initial.year);
  const [month, setMonth] = useState<number>(initial.month);

  const generateMutation = useGenerateSchedule();

  const yearOptions = useMemo(() => {
    const baseYear = Math.max(2026, new Date().getFullYear());
    return [baseYear, baseYear + 1, baseYear + 2];
  }, []);

  const conflictingRun = useMemo(
    () =>
      existingGenerations.find(
        (run) =>
          run.year === year &&
          run.month === month &&
          ACTIVE_STATUSES.has(run.status)
      ) ?? null,
    [existingGenerations, year, month]
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (conflictingRun || generateMutation.isPending) return;

    generateMutation.mutate(
      { year, month },
      {
        onSuccess: (created) => {
          onOpenChange(false);
          onGenerated?.(created);
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!generateMutation.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <CalendarPlus className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>Generate Monthly Schedule</span>
          </DialogTitle>
          <DialogDescription>
            Automatically assign shifts and rooms for active doctors in{" "}
            <span className="font-semibold text-foreground">
              {departmentName ?? "your department"}
            </span>
            . The schedule starts as a draft until you publish it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="schedule-month-select"
                className="text-xs font-semibold text-foreground"
              >
                Month
              </label>
              <Select
                value={String(month)}
                onValueChange={(val) => {
                  if (val) setMonth(Number(val));
                }}
                disabled={generateMutation.isPending}
              >
                <SelectTrigger
                  id="schedule-month-select"
                  className="w-full h-9 cursor-pointer"
                >
                  <SelectValue>
                    {MONTH_NAMES[month - 1]} ({String(month).padStart(2, "0")})
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {MONTH_NAMES.map((name, idx) => {
                    const monthNumber = idx + 1;
                    return (
                      <SelectItem
                        key={monthNumber}
                        value={String(monthNumber)}
                        className="cursor-pointer"
                      >
                        {name} ({String(monthNumber).padStart(2, "0")})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="schedule-year-select"
                className="text-xs font-semibold text-foreground"
              >
                Year
              </label>
              <Select
                value={String(year)}
                onValueChange={(val) => {
                  if (val) setYear(Number(val));
                }}
                disabled={generateMutation.isPending}
              >
                <SelectTrigger
                  id="schedule-year-select"
                  className="w-full h-9 cursor-pointer"
                >
                  <SelectValue>{year}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map((y) => (
                    <SelectItem
                      key={y}
                      value={String(y)}
                      className="cursor-pointer"
                    >
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {conflictingRun ? (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2.5"
            >
              <AlertTriangle
                className="h-4 w-4 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-semibold">
                  {formatPeriodLabel(year, month)} already has an active schedule (
                  {getGenerationStatusMeta(conflictingRun.status).label}).
                </p>
                <p className="text-amber-800/90">
                  Cancel the existing run first if you want to regenerate shifts for
                  this month.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-foreground">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-primary shrink-0"
                  aria-hidden="true"
                />
                <span>Solver rules applied automatically</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                <li>Only active doctors and rooms in your department are scheduled</li>
                <li>Respects monthly target hours, max 2 shifts/day, and Sunday rest</li>
                <li>Remains invisible on the weekly schedule until published</li>
              </ul>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={generateMutation.isPending}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={Boolean(conflictingRun) || generateMutation.isPending}
              className="cursor-pointer gap-1.5"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Solving optimal shifts...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Draft</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
