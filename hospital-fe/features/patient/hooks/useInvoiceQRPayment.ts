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
        let resolvedInfo: PatientInvoiceDTO | null = null;
        if (typeof window !== "undefined") {
          const cachedInfo = sessionStorage.getItem(
            `invoice_info_${invoiceId}`
          );
          if (cachedInfo) {
            try {
              resolvedInfo = JSON.parse(cachedInfo) as PatientInvoiceDTO;
              setInvoiceInfo(resolvedInfo);
            } catch {
              /* ignore invalid json */
            }
          }
        }

        if (!resolvedInfo) {
          try {
            const pageRes = await billingService.getInvoicesPage({
              page: 1,
              size: 100,
            });
            const found = pageRes.data.find(
              (inv) => inv.invoiceId === invoiceId
            );
            if (found) {
              resolvedInfo = found;
              setInvoiceInfo(found);
              if (typeof window !== "undefined") {
                sessionStorage.setItem(
                  `invoice_info_${invoiceId}`,
                  JSON.stringify(found)
                );
              }
            }
          } catch {
            /* non-fatal if metadata lookup fails */
          }
        }

        if (typeof window !== "undefined") {
          const cachedQr = sessionStorage.getItem(`invoice_qr_${invoiceId}`);
          if (cachedQr) {
            setQrCodeUrl(cachedQr);
            setLoading(false);
            return;
          }
        }

        const url = await billingService.getInvoiceQRCode(invoiceId);
        setQrCodeUrl(url);
        if (typeof window !== "undefined" && url) {
          sessionStorage.setItem(`invoice_qr_${invoiceId}`, url);
        }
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

  // Poll invoice status so the patient is redirected back once transfer reconciliation marks it PAID
  useEffect(() => {
    if (!invoiceId) return;
    let cancelled = false;

    const pollStatus = async () => {
      try {
        const pageRes = await billingService.getInvoicesPage({
          page: 1,
          size: 100,
        });
        const found = pageRes.data.find((inv) => inv.invoiceId === invoiceId);
        if (!cancelled && found) {
          setInvoiceInfo(found);
          if (found.status === "PAID") {
            if (typeof window !== "undefined") {
              sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
              sessionStorage.removeItem(`invoice_info_${invoiceId}`);
            }
            router.push("/patient/billing");
          }
        }
      } catch {
        /* ignore transient polling errors */
      }
    };

    const interval = window.setInterval(pollStatus, 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [invoiceId, router]);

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

