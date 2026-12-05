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
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    let active = true;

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
              const parsed = JSON.parse(cachedInfo) as PatientInvoiceDTO;
              if (active) {
                setInvoiceInfo(parsed);
                if (parsed.status === "PAID") {
                  setIsPaid(true);
                  setLoading(false);
                  return;
                }
              }
            } catch {
              /* ignore invalid json */
            }
          }
        }

        // Refresh invoice metadata from backend so status and amount stay accurate.
        let foundInMyInvoices = false;
        try {
          const pageRes = await billingService.getInvoicesPage({
            page: 1,
            size: 100,
          });
          const found = pageRes.data.find(
            (inv) => inv.invoiceId === invoiceId
          );
          if (active && found) {
            foundInMyInvoices = true;
            setInvoiceInfo(found);
            if (found.status === "PAID") {
              setIsPaid(true);
              if (typeof window !== "undefined") {
                sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
                sessionStorage.removeItem(`invoice_info_${invoiceId}`);
              }
              setLoading(false);
              return;
            }
            if (found.status === "CANCELLED") {
              setError("This invoice has been cancelled.");
              setLoading(false);
              return;
            }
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

        if (!active) return;

        if (foundInMyInvoices && typeof window !== "undefined") {
          const cachedQr = sessionStorage.getItem(`invoice_qr_${invoiceId}`);
          if (cachedQr) {
            if (active) {
              setQrCodeUrl(cachedQr);
              setLoading(false);
            }
            return;
          }
        }

        const url = await billingService.getInvoiceQRCode(invoiceId);
        if (!active) return;
        setQrCodeUrl(url);
        if (typeof window !== "undefined" && url) {
          sessionStorage.setItem(`invoice_qr_${invoiceId}`, url);
        }
      } catch (err: any) {
        console.error("Failed to fetch invoice QR code:", err);
        if (active) {
          if (err?.response?.status === 403) {
            if (typeof window !== "undefined") {
              sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
              sessionStorage.removeItem(`invoice_info_${invoiceId}`);
            }
            setError("You do not have permission to access this invoice.");
          } else {
            setError("Could not load QR code for this invoice.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (invoiceId) {
      void loadQrCode();
    }

    return () => {
      active = false;
    };
  }, [invoiceId]);

  // Poll invoice status so the patient sees confirmation as soon as transfer reconciliation marks it PAID
  useEffect(() => {
    if (!invoiceId || loading || isPaid || error) return;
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
            setIsPaid(true);
            if (typeof window !== "undefined") {
              sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
              sessionStorage.removeItem(`invoice_info_${invoiceId}`);
            }
          } else if (found.status === "CANCELLED") {
            setError("This invoice has been cancelled.");
          }
        }
      } catch {
        /* ignore transient polling errors */
      }
    };

    const interval = window.setInterval(pollStatus, 5_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [invoiceId, loading, isPaid, error]);

  const handleCancelInvoice = async () => {
    setCancelling(true);
    try {
      await billingService.cancelInvoice(invoiceId);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
        sessionStorage.removeItem(`invoice_info_${invoiceId}`);
      }
      router.push("/patient/billing");
    } catch (err: any) {
      console.error("Failed to cancel invoice:", err);
      if (err?.response?.status === 403) {
        alert("You do not have permission to cancel this invoice.");
      } else {
        alert("Failed to cancel the invoice. Please try again.");
      }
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
    isPaid,
    displayCode,
    displayAmount,
    transferContent,
    handleCancelInvoice,
  };
}

