import React from "react";
import { QrCode, CreditCard, Wallet, Landmark } from "lucide-react";
import { PaymentMethod } from "@/features/admin/types/payment";
import { cn } from "@/lib/utils";

interface PaymentMethodBadgeProps {
  method: PaymentMethod;
  className?: string;
}

export function PaymentMethodBadge({
  method,
  className,
}: PaymentMethodBadgeProps) {
  const getIcon = () => {
    switch (method) {
      case "QR Pay":
        return <QrCode className="h-3.5 w-3.5 text-teal-600 shrink-0" aria-hidden="true" />;
      case "Bank Card":
        return <CreditCard className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />;
      case "E-Wallet":
        return <Wallet className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />;
      case "Internet Banking":
        return <Landmark className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />;
      default:
        return <CreditCard className="h-3.5 w-3.5 text-gray-500 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-100 text-gray-700 font-medium text-xs",
        className
      )}
    >
      {getIcon()}
      <span>{method}</span>
    </div>
  );
}
