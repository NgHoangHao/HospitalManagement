import { API_ORIGIN, resolveAvatar } from "@/lib/avatar";

export { API_ORIGIN };

/** Resolve relative upload URLs against the backend origin. */
export function resolveImageUrl(url: string | null | undefined): string | null {
  return resolveAvatar(url) || null;
}

export function toDateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function hhmm(iso: string): string {
  const t = iso.includes("T") ? iso.split("T")[1] : iso;
  return t.slice(0, 5);
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}₫`;
}

export const primaryBtn =
  "px-8 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed";
export const outlineBtn =
  "px-8 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition";

