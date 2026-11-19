"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { billingService } from "../services/billing.service";
import { BillingStatusTab, PatientInvoiceDTO } from "../types";

const POLL_INTERVAL_MS = 4_000;

export function isUnpaidStatus(status: string | null | undefined): boolean {
  const s = (status || "").toUpperCase();
  return s === "PENDING" || s === "UNPAID" || s === "PARTIAL" || s === "AWAITING_CASH";
}

export function usePatientBilling() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<PatientInvoiceDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<BillingStatusTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal states for "View Detail" (payments) and "View Service" (services)
  const [detailInvoice, setDetailInvoice] = useState<PatientInvoiceDTO | null>(null);
  const [serviceInvoice, setServiceInvoice] = useState<PatientInvoiceDTO | null>(null);

  // Inline VietQR codes auto-loaded whenever the cashier chooses BANK_TRANSFER
  const [qrByInvoiceId, setQrByInvoiceId] = useState<Record<string, string>>({});
  const [qrLoadingIds, setQrLoadingIds] = useState<Record<string, boolean>>({});
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);
  const qrFetchedRef = useRef<Set<string>>(new Set());

  const fetchInvoices = useCallback(
    async (targetPage: number, tab: BillingStatusTab, silent = false) => {
      if (!silent) setLoading(true);
      try {
        const filter: Record<string, string> = {};
        if (tab === "PAID") {
          filter.status = "PAID";
        }
        // For UNPAID, query without narrowing to PENDING alone so AWAITING_CASH and PARTIAL are included.
        const res = await billingService.getInvoicesPage({
          page: tab === "UNPAID" ? 1 : targetPage,
          size: tab === "UNPAID" ? 50 : size,
          sortDirection: "DESC",
          filter,
        });

        setInvoices(res.data);
        if (tab === "UNPAID") {
          const unpaidCount = res.data.filter((inv) => isUnpaidStatus(inv.status)).length;
          setTotalPages(1);
          setTotalElements(unpaidCount);
        } else {
          setTotalPages(Math.max(1, res.totalPages || 1));
          setTotalElements(res.totalElements || 0);
        }
      } catch (error) {
        if (!silent) {
          console.error("Failed to fetch invoices:", error);
          setInvoices([]);
          setTotalPages(1);
          setTotalElements(0);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [size]
  );

  // Initial load + silent 4-second polling so cashier's QR/Cash choice and PAID updates appear live
  useEffect(() => {
    void fetchInvoices(page, statusFilter, false);
    const timer = setInterval(() => {
      void fetchInvoices(page, statusFilter, true);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [page, statusFilter, fetchInvoices]);

  // Automatically fetch VietQR whenever an unpaid invoice is routed to BANK_TRANSFER by the cashier
  useEffect(() => {
    const activeBankTransferIds = new Set(
      invoices
        .filter(
          (inv) =>
            isUnpaidStatus(inv.status) &&
            inv.preferredPaymentMethod === "BANK_TRANSFER"
        )
        .map((inv) => inv.invoiceId)
    );

    // Clear cached QR if cashier switched to CASH or invoice became PAID/CANCELLED
    setQrByInvoiceId((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const id of Object.keys(next)) {
        if (!activeBankTransferIds.has(id)) {
          delete next[id];
          qrFetchedRef.current.delete(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });

    activeBankTransferIds.forEach((invoiceId) => {
      if (qrFetchedRef.current.has(invoiceId)) return;
      qrFetchedRef.current.add(invoiceId);
      setQrLoadingIds((prev) => ({ ...prev, [invoiceId]: true }));
      billingService
        .getInvoiceQRCode(invoiceId)
        .then((url) => {
          if (url) {
            setQrByInvoiceId((prev) => ({ ...prev, [invoiceId]: url }));
          } else {
            qrFetchedRef.current.delete(invoiceId);
          }
        })
        .catch(() => {
          qrFetchedRef.current.delete(invoiceId);
        })
        .finally(() => {
          setQrLoadingIds((prev) => {
            const next = { ...prev };
            delete next[invoiceId];
            return next;
          });
        });
    });
  }, [invoices]);

  const handleTabChange = (tab: BillingStatusTab) => {
    setStatusFilter(tab);
    setPage(1);
  };

  const handlePayQrCode = async (inv: PatientInvoiceDTO) => {
    setQrLoadingId(inv.invoiceId);
    try {
      const qrUrl =
        qrByInvoiceId[inv.invoiceId] ||
        (await billingService.getInvoiceQRCode(inv.invoiceId));
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`invoice_qr_${inv.invoiceId}`, qrUrl || "");
        sessionStorage.setItem(
          `invoice_info_${inv.invoiceId}`,
          JSON.stringify(inv)
        );
      }
      router.push(`/patient/billing/${inv.invoiceId}`);
    } catch (error) {
      console.error("Failed to generate QR code for invoice:", error);
      alert("Không thể tạo mã QR lúc này. Vui lòng chờ thu ngân chọn Chuyển khoản QR.");
    } finally {
      setQrLoadingId(null);
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "PAID") return inv.status === "PAID";
    if (statusFilter === "UNPAID") return isUnpaidStatus(inv.status);
    return true;
  });

  return {
    invoices,
    filteredInvoices,
    statusFilter,
    loading,
    page,
    setPage,
    size,
    totalPages,
    totalElements,
    detailInvoice,
    setDetailInvoice,
    serviceInvoice,
    setServiceInvoice,
    qrLoadingId,
    qrByInvoiceId,
    qrLoadingIds,
    handleTabChange,
    handlePayQrCode,
  };
}
