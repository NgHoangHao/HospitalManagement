"use client";

import React from "react";
import { useInvoiceQRPayment } from "@/features/patient/hooks/useInvoiceQRPayment";
import { InvoiceQRPaymentCard } from "@/features/patient/components/billing/InvoiceQRPaymentCard";

export default function InvoiceQRCodePaymentPage() {
  const {
    qrCodeUrl,
    status,
    preferredMethod,
    loading,
    error,
    displayCode,
    displayAmount,
    transferContent,
  } = useInvoiceQRPayment();

  return (
    <InvoiceQRPaymentCard
      displayCode={displayCode}
      displayAmount={displayAmount}
      transferContent={transferContent}
      qrCodeUrl={qrCodeUrl}
      status={status}
      preferredMethod={preferredMethod}
      loading={loading}
      error={error}
    />
  );
}
