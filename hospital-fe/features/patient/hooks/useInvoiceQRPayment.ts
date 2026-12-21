"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { AxiosError } from "axios";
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
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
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

  const clearCachedInvoice = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
      sessionStorage.removeItem(`invoice_info_${invoiceId}`);
    }
  }, [invoiceId]);

  const applyPaymentStatus = useCallback(
    (status?: string, message?: string) => {
      if (status === "PAID") {
        setIsPaid(true);
        setConfirmError(null);
        setInvoiceInfo((prev) => (prev ? { ...prev, status: "PAID" } : prev));
        clearCachedInvoice();
      } else if (status === "CANCELLED") {
        clearCachedInvoice();
        setError("This invoice has been cancelled.");
      } else if (status === "FAILED") {
        setConfirmError(
          message ||
            "Payment failed (insufficient amount). Please contact the cashier."
        );
      }
    },
    [clearCachedInvoice]
  );

  // Listen for realtime invoice status updates pushed by backend when PayOS webhook arrives
  useEffect(() => {
    if (!invoiceId || loading || isPaid || error) return;
    return billingService.subscribeInvoicePaymentStream(invoiceId, (payload) => {
      applyPaymentStatus(payload.status, payload.message);
    });
  }, [invoiceId, loading, isPaid, error, applyPaymentStatus]);

  // Fallback manual confirmation (e.g. local dev without public PayOS webhook URL)
  const handleConfirmPayment = useCallback(async () => {
    if (!invoiceId || confirming || isPaid) return;
    setConfirming(true);
    setConfirmError(null);
    try {
      const status = await billingService.confirmInvoicePayment(invoiceId);
      applyPaymentStatus(status);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setConfirmError(
        axiosErr?.response?.data?.message ||
          "Payment has not been received yet. Please try again in a few seconds."
      );
    } finally {
      setConfirming(false);
    }
  }, [invoiceId, confirming, isPaid, applyPaymentStatus]);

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
    confirming,
    confirmError,
    error,
    isPaid,
    displayCode,
    displayAmount,
    transferContent,
    handleConfirmPayment,
    handleCancelInvoice,
  };
}

