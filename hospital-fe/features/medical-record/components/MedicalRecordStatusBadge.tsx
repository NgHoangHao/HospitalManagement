import { cn } from "@/lib/utils";
import { MedicalRecordStatus, TestStatus } from "../types";

const RECORD_STYLES: Record<MedicalRecordStatus, string> = {
  DRAFT: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-700 border-rose-200",
};

const TEST_STYLES: Record<TestStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700 border-slate-200",
  COMPLETED: "bg-sky-100 text-sky-800 border-sky-200",
  VERIFIED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-700 border-rose-200",
};

function label(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export function MedicalRecordStatusBadge({ status }: { status: MedicalRecordStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
        RECORD_STYLES[status] ?? "bg-muted text-muted-foreground border-border"
      )}
    >
      {label(status)}
    </span>
  );
}

export function TestResultStatusBadge({ status }: { status: TestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        TEST_STYLES[status] ?? "bg-muted text-muted-foreground border-border"
      )}
    >
      {label(status)}
    </span>
  );
}

export function TestResultFlagBadge({ flag }: { flag: string | null }) {
  if (!flag) return <span className="text-muted-foreground text-xs">—</span>;
  const styles: Record<string, string> = {
    HIGH: "bg-rose-100 text-rose-700 border-rose-200",
    LOW: "bg-amber-100 text-amber-800 border-amber-200",
    NORMAL: "bg-emerald-100 text-emerald-800 border-emerald-200",
    ABNORMAL: "bg-rose-100 text-rose-700 border-rose-200",
    UNKNOWN: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold",
        styles[flag] ?? "bg-muted text-muted-foreground border-border"
      )}
    >
      {label(flag)}
    </span>
  );
}
