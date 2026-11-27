"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { billingService } from "../services/billing.service";
import { appointmentService } from "../services/appointment.service";
import { BillingStatusTab, PatientInvoiceDTO } from "../types";

export function isUnpaidStatus(status: string | null | undefined): boolean {
  const s = (status || "").toUpperCase();
  return (
    s === "PENDING" ||
    s === "AWAITING_CASH" ||
    s === "UNPAID" ||
    s === "PARTIAL"
  );
}

export function usePatientBilling() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<PatientInvoiceDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<BillingStatusTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal states for "View Detail" (payments) and "View Service" (services)
  const [detailInvoice, setDetailInvoice] = useState<PatientInvoiceDTO | null>(
    null
  );
  const [serviceInvoice, setServiceInvoice] =
    useState<PatientInvoiceDTO | null>(null);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);
  /** Appointment ids closed during this page visit (COMPLETED -> CLOSED). */
  const [closedAppointments, setClosedAppointments] = useState<Set<string>>(
    new Set()
  );
  const [closingId, setClosingId] = useState<string | null>(null);
  const [choosingMethodId, setChoosingMethodId] = useState<string | null>(null);
  const [appointmentStatus, setAppointmentStatus] = useState<
    Record<string, string>
  >({});

  const fetchInvoices = useCallback(
    async (
      targetPage: number,
      tab: BillingStatusTab,
      options?: { silent?: boolean }
    ) => {
      const silent = Boolean(options?.silent);
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const filter: Record<string, string> = {};
        if (tab === "PAID") {
          filter.status = "PAID";
        } else if (tab === "UNPAID") {
          filter.status = "UNPAID";
        }

        const res = await billingService.getInvoicesPage({
          page: targetPage,
          size,
          sortDirection: "DESC",
          filter,
        });

        setInvoices(res.data);
        setTotalPages(Math.max(1, res.totalPages || 1));
        setTotalElements(res.totalElements || 0);

        // Load each invoice's visit status so the page knows whether the patient
        // still has to close the visit before paying.
        const ids = Array.from(
          new Set(
            res.data
              .map((inv) => inv.appointmentId)
              .filter((id): id is string => Boolean(id))
          )
        );
        const statuses = await Promise.all(
          ids.map(async (id) => {
            try {
              const dto = await appointmentService.getAppointmentDetailDto(id);
              return [id, dto.status] as const;
            } catch {
              return [id, ""] as const;
            }
          })
        );
        setAppointmentStatus(Object.fromEntries(statuses));
      } catch (error) {
        console.error("Failed to fetch invoices:", error);
        if (!silent) {
          setInvoices([]);
          setTotalPages(1);
          setTotalElements(0);
        }
      } finally {
        if (silent) {
          setRefreshing(false);
        } else {
          setLoading(false);
        }
      }
    },
    [size]
  );

  useEffect(() => {
    fetchInvoices(page, statusFilter);
  }, [page, statusFilter, fetchInvoices]);

  const hasUnpaidInvoices = invoices.some((inv) => isUnpaidStatus(inv.status));

  // Keep unpaid invoices synced when cashier updates payment method (e.g. BANK_TRANSFER)
  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === "visible") {
        void fetchInvoices(page, statusFilter, { silent: true });
      }
    };

    window.addEventListener("focus", refreshSilently);
    document.addEventListener("visibilitychange", refreshSilently);

    const interval = hasUnpaidInvoices
      ? window.setInterval(refreshSilently, 10_000)
      : null;

    return () => {
      window.removeEventListener("focus", refreshSilently);
      document.removeEventListener("visibilitychange", refreshSilently);
      if (interval !== null) {
        window.clearInterval(interval);
      }
    };
  }, [page, statusFilter, hasUnpaidInvoices, fetchInvoices]);

  const handleRefresh = useCallback(() => {
    void fetchInvoices(page, statusFilter, { silent: true });
  }, [page, statusFilter, fetchInvoices]);

  const handleTabChange = (tab: BillingStatusTab) => {
    setStatusFilter(tab);
    setPage(1);
  };

  const handlePayQrCode = async (inv: PatientInvoiceDTO) => {
    setQrLoadingId(inv.invoiceId);
    try {
      const qrUrl = await billingService.getInvoiceQRCode(inv.invoiceId);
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
      alert("Could not generate QR code for this invoice. Please try again.");
    } finally {
      setQrLoadingId(null);
    }
  };

  /**
   * Closing the visit is the patient's own step after the doctor signed it:
   * COMPLETED -> CLOSED. Only then may a payment method be chosen.
   */
  const handleConfirmClosure = async (inv: PatientInvoiceDTO) => {
    if (!inv.appointmentId) {
      alert(
        "This invoice is not linked to a visit, so there is nothing to confirm."
      );
      return;
    }
    setClosingId(inv.invoiceId);
    try {
      await appointmentService.confirmVisitClosure(inv.appointmentId);
      setClosedAppointments((prev) =>
        new Set(prev).add(inv.appointmentId as string)
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Could not confirm the visit. Please try again."
      );
    } finally {
      setClosingId(null);
    }
  };

  /**
   * After the visit is closed the patient picks how to pay.
   * CASH moves the invoice to the cashier's collection list, BANK_TRANSFER keeps the QR flow.
   */
  const handleChooseMethod = async (
    inv: PatientInvoiceDTO,
    method: "CASH" | "BANK_TRANSFER"
  ) => {
    setChoosingMethodId(inv.invoiceId);
    try {
      await billingService.choosePaymentMethod(inv.invoiceId, method);
      setInvoices((prev) =>
        prev.map((item) =>
          item.invoiceId === inv.invoiceId
            ? {
                ...item,
                preferredPaymentMethod: method,
                status: method === "CASH" ? "AWAITING_CASH" : "PENDING",
              }
            : item
        )
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Could not save the payment method. Please try again."
      );
    } finally {
      setChoosingMethodId(null);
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
    refreshing,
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
    closedAppointments,
    closingId,
    choosingMethodId,
    appointmentStatus,
    handleTabChange,
    handleRefresh,
    handlePayQrCode,
    handleConfirmClosure,
    handleChooseMethod,
  };
}

