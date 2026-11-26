"use client";

import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";

import { InvoiceStatus } from "@/features/cashier/types/invoice";
import { InvoiceFilters } from "@/features/cashier/components/invoices/InvoiceFilters";
import { InvoiceTable } from "@/features/cashier/components/invoices/InvoiceTable";
import { useInvoices } from "@/features/cashier/hooks/useInvoices";
import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";

const STATUS_TO_SERVER: Record<InvoiceStatus, string> = {
  Pending: "PENDING",
  Paid: "PAID",
  Partial: "PARTIAL",
  Cancelled: "CANCELLED",
  Refunded: "REFUNDED",
  Failed: "FAILED",
  Overdue: "PENDING",
  "Awaiting cash": "AWAITING_CASH",
};

export function InvoiceListPage() {
  const {
    invoices,
    loading,
    error,
    refresh,
    page,
    setPage,
    size,
    setSize,
    search,
    setSearch,
    status: serverStatus,
    setStatus: setServerStatus,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    totalElements,
    totalPages,
  } = useInvoices();

  // The table still exposes the old labels, so map them onto the server enum values.
  const status: InvoiceStatus | "All Status" =
    serverStatus === "All"
      ? "All Status"
      : (Object.entries(STATUS_TO_SERVER).find(
          ([, value]) => value === serverStatus
        )?.[0] as InvoiceStatus);

  const handleStatusChange = (next: InvoiceStatus | "All Status") => {
    setServerStatus(next === "All Status" ? "All" : STATUS_TO_SERVER[next] ?? "All");
    setPage(1);
  };

  const hasFilters =
    search.trim() !== "" || serverStatus !== "All" || fromDate !== "" || toDate !== "";

  const clearFilters = () => {
    setSearch("");
    setServerStatus("All");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  return (
    <CashierPageShell>
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[22px] font-bold text-foreground">Invoice List</h2>
          <div className="flex items-center gap-2">
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
              >
                Clear filters
              </button>
            )}
            <button
              onClick={() => void refresh()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>

        <InvoiceFilters
          search={search}
          status={status}
          fromDate={fromDate}
          toDate={toDate}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onStatusChange={handleStatusChange}
          onFromDateChange={(value) => {
            setFromDate(value);
            setPage(1);
          }}
          onToDateChange={(value) => {
            setToDate(value);
            setPage(1);
          }}
        />

        {error && (
          <div className="mb-4 mt-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4">
          {loading ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Loading invoices...
            </div>
          ) : invoices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-5 py-14 text-center">
              <p className="text-sm font-semibold text-foreground">No invoices found</p>
              <p className="text-xs text-muted-foreground">
                {hasFilters
                  ? "No invoices match the current filters."
                  : "Invoices appear here after a doctor confirms a patient visit."}
              </p>
            </div>
          ) : (
            <InvoiceTable invoices={invoices} />
          )}
        </div>

        {totalElements > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span>
                Showing {(page - 1) * size + 1}-{Math.min(page * size, totalElements)} of{" "}
                {totalElements}
              </span>
              <select
                value={size}
                onChange={(event) => {
                  setSize(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-border bg-card px-2 py-1"
              >
                {[10, 20, 50].map((option) => (
                  <option key={option} value={option}>
                    {option} / page
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-border bg-card p-1.5 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-semibold text-foreground">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-border bg-card p-1.5 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </CashierPageShell>
  );
}
