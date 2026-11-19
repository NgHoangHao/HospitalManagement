"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { billingService } from "../services/billing.service";
import { PatientInvoiceDTO } from "../types";

const POLL_INTERVAL_MS = 4_000;

export function useInvoiceQRPayment() {
  const params = useParams();
  const invoiceId = params.invoiceId as string;

  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [invoiceInfo, setInvoiceInfo] = useState<PatientInvoiceDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInvoiceAndQr = useCallback(
    async (silent = false) => {
      if (!invoiceId) return;
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const detail = await billingService.getMyInvoiceDetail(invoiceId);
        setInvoiceInfo(detail);

        const status = (detail.status || "").toUpperCase();
        if (status === "PAID" || status === "CANCELLED" || status === "AWAITING_CASH") {
          setQrCodeUrl(null);
          setError(null);
          return;
        }

        if (detail.preferredPaymentMethod !== "BANK_TRANSFER") {
          setQrCodeUrl(null);
          setError(null);
          return;
        }

        // Only fetch QR if we don't have one yet
        setQrCodeUrl((current) => current);
        const cachedQr =
          typeof window !== "undefined"
            ? sessionStorage.getItem(`invoice_qr_${invoiceId}`)
            : null;
        if (cachedQr) {
          setQrCodeUrl(cachedQr);
        } else {
          const url = await billingService.getInvoiceQRCode(invoiceId);
          setQrCodeUrl(url);
          if (typeof window !== "undefined" && url) {
            sessionStorage.setItem(`invoice_qr_${invoiceId}`, url);
          }
        }
        setError(null);
      } catch (err) {
        if (!silent) {
          console.error("Failed to fetch invoice QR code:", err);
          setError("Không thể tải mã QR cho hóa đơn này.");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [invoiceId]
  );

  useEffect(() => {
    if (!invoiceId) return;
    if (typeof window !== "undefined") {
      const cachedInfo = sessionStorage.getItem(`invoice_info_${invoiceId}`);
      if (cachedInfo) {
        try {
          setInvoiceInfo(JSON.parse(cachedInfo));
        } catch {
          /* ignore */
        }
      }
    }
    void loadInvoiceAndQr(false);
    const timer = setInterval(() => {
      void loadInvoiceAndQr(true);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [invoiceId, loadInvoiceAndQr]);

  const status = (invoiceInfo?.status || "").toUpperCase();
  const preferredMethod = invoiceInfo?.preferredPaymentMethod ?? null;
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
    status,
    preferredMethod,
    loading,
    error,
    displayCode,
    displayAmount,
    transferContent,
  };
}
