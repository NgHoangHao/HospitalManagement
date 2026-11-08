"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { billingService } from "../services/billing.service";
import { PatientInvoiceDTO } from "../types";

export function useInvoiceQRPayment() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params.invoiceId as string;

  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [invoiceInfo, setInvoiceInfo] = useState<PatientInvoiceDTO | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadQrCode() {
      setLoading(true);
      setError(null);
      try {
        if (typeof window !== "undefined") {
          const cachedInfo = sessionStorage.getItem(
            `invoice_info_${invoiceId}`
          );
          if (cachedInfo) {
            try {
              setInvoiceInfo(JSON.parse(cachedInfo));
            } catch {
              /* ignore invalid json */
            }
          }

          const cachedQr = sessionStorage.getItem(`invoice_qr_${invoiceId}`);
          if (cachedQr) {
            setQrCodeUrl(cachedQr);
            setLoading(false);
            return;
          }
        }

        const url = await billingService.getInvoiceQRCode(invoiceId);
        setQrCodeUrl(url);
      } catch (err) {
        console.error("Failed to fetch invoice QR code:", err);
        setError("Could not load QR code for this invoice.");
      } finally {
        setLoading(false);
      }
    }

    if (invoiceId) {
      void loadQrCode();
    }
  }, [invoiceId]);

  const handleCancelInvoice = async () => {
    setCancelling(true);
    try {
      await billingService.cancelInvoice(invoiceId);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
        sessionStorage.removeItem(`invoice_info_${invoiceId}`);
      }
      router.push("/patient/billing");
    } catch (err) {
      console.error("Failed to cancel invoice:", err);
      alert("Failed to cancel the invoice. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const displayCode =
    invoiceInfo?.invoiceCode ||
    (invoiceId ? `INV-${invoiceId.slice(0, 8).toUpperCase()}` : "—");
  const displayAmount =
    invoiceInfo?.grandTotal ?? invoiceInfo?.totalAmount ?? null;
  const transferContent = invoiceId ? `HD ${invoiceId.slice(0, 8)}` : "";

  return {
    invoiceId,
    qrCodeUrl,
    invoiceInfo,
    loading,
    cancelling,
    error,
    displayCode,
    displayAmount,
    transferContent,
    handleCancelInvoice,
  };
}

