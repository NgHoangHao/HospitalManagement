"use client";

import React from "react";
import { useInvoiceQRPayment } from "@/features/patient/hooks/useInvoiceQRPayment";
import { InvoiceQRPaymentCard } from "@/features/patient/components/billing/InvoiceQRPaymentCard";

export default function InvoiceQRCodePaymentPage() {
  const {
    qrCodeUrl,
    loading,
    cancelling,
    confirming,
    confirmError,
    error,
    isPaid,
    displayCode,
    displayAmount,
    transferContent,
    handleConfirmPayment,
    handleCancelInvoice,
  } = useInvoiceQRPayment();

  return (
    <InvoiceQRPaymentCard
      displayCode={displayCode}
      displayAmount={displayAmount}
      transferContent={transferContent}
      qrCodeUrl={qrCodeUrl}
      loading={loading}
      cancelling={cancelling}
      confirming={confirming}
      confirmError={confirmError}
      error={error}
      isPaid={isPaid}
      onConfirmPayment={handleConfirmPayment}
      onCancelInvoice={handleCancelInvoice}
    />
  );
}
