import React from "react";
import { PaymentStatus } from "@/features/admin/types/payment";
import { cn } from "@/lib/utils";

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  className,
}: PaymentStatusBadgeProps) {
  let badgeStyles = "";

  switch (status) {
    case "Paid":
      badgeStyles = "bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold";
      break;
    case "Pending":
      badgeStyles = "bg-amber-50 border border-amber-200 text-amber-700 font-semibold";
      break;
    case "Partial":
      badgeStyles = "bg-sky-50 border border-sky-200 text-sky-700 font-semibold";
      break;
    case "Awaiting Cash":
      badgeStyles = "bg-orange-50 border border-orange-200 text-orange-700 font-semibold";
      break;
    case "Failed":
      badgeStyles = "bg-rose-50 border border-rose-200 text-rose-700 font-semibold";
      break;
    case "Refunded":
      badgeStyles = "bg-slate-100 border border-slate-200 text-slate-700 font-semibold";
      break;
    default:
      badgeStyles = "bg-gray-100 border border-gray-200 text-gray-700 font-medium";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-2.5 py-0.5 text-[11px] rounded-full transition-colors whitespace-nowrap",
        badgeStyles,
        className
      )}
    >
      {status}
    </span>
  );
}
