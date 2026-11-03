'use client';

import { useRouter } from 'next/navigation';
import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { InvoiceStatus, PaymentStatus } from '@/features/cashier/types/invoice';
import { InvoiceFilters } from '@/features/cashier/components/invoices/InvoiceFilters';
import { InvoiceTable } from '@/features/cashier/components/invoices/InvoiceTable';
import { useInvoices } from '@/features/cashier/hooks/useInvoices';
import { Sidebar } from '@/components/cashier/layout/Sidebar';
import { DashboardHeader } from '@/components/cashier/layout/Header';
import { Footer } from '@/components/cashier/layout/Footer';

const STATUS_TO_SERVER: Record<InvoiceStatus, string> = {
    Pending: 'PENDING',
    Paid: 'PAID',
    Partial: 'PARTIAL',
    Cancelled: 'CANCELLED',
    Refunded: 'REFUNDED',
    Failed: 'FAILED',
    Overdue: 'PENDING',
};

export default function InvoiceListPage() {
    const router = useRouter();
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
        totalElements,
        totalPages,
    } = useInvoices();

    // The table still exposes the old labels, so map them onto the server enum values.
    const status: InvoiceStatus | 'All Status' =
        serverStatus === 'All'
            ? 'All Status'
            : (Object.entries(STATUS_TO_SERVER).find(([, value]) => value === serverStatus)?.[0] as InvoiceStatus);

    const handleStatusChange = (next: InvoiceStatus | 'All Status') => {
        setServerStatus(next === 'All Status' ? 'All' : STATUS_TO_SERVER[next] ?? 'All');
        setPage(1);
    };

    const handleGenerateInvoice = () => {
        router.push('/cashier/invoice-management/create');
    };

    return (
        <div className="flex min-h-screen bg-[#FAFAFB] font-sans">
            <Sidebar className="lg:block" />

            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                <DashboardHeader onMenuClick={() => undefined} />

                <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">
                    <div className="flex-1 overflow-auto p-4 lg:p-8">
                        <div className="max-w-[1200px] mx-auto">
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-[22px] font-bold text-gray-800">Invoice List</h2>
                                <button
                                    onClick={() => void refresh()}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                    Refresh
                                </button>
                            </div>

                            <InvoiceFilters
                                search={search}
                                status={status}
                                paymentStatus={'All' as PaymentStatus | 'All'}
                                onSearchChange={(value) => {
                                    setSearch(value);
                                    setPage(1);
                                }}
                                onStatusChange={handleStatusChange}
                                onPaymentStatusChange={() => undefined}
                                onGenerateInvoice={handleGenerateInvoice}
                            />

                            {error && (
                                <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {loading ? (
                                <div className="py-16 text-center text-sm text-gray-500">
                                    Loading invoices...
                                </div>
                            ) : invoices.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-gray-300 px-5 py-14 text-center">
                                    <p className="text-sm font-semibold text-gray-800">No invoices found</p>
                                    <p className="text-xs text-gray-500">
                                        Create an invoice for a patient visit to get started.
                                    </p>
                                </div>
                            ) : (
                                <InvoiceTable invoices={invoices} />
                            )}

                            {totalElements > 0 && (
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                                    <div className="flex items-center gap-2">
                                        <span>
                                            Showing {(page - 1) * size + 1}-
                                            {Math.min(page * size, totalElements)} of {totalElements}
                                        </span>
                                        <select
                                            value={size}
                                            onChange={(event) => {
                                                setSize(Number(event.target.value));
                                                setPage(1);
                                            }}
                                            className="rounded-lg border border-gray-200 bg-white px-2 py-1"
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
                                            className="rounded-lg border border-gray-200 bg-white p-1.5 disabled:opacity-40"
                                            aria-label="Previous page"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <span className="font-semibold text-gray-700">
                                            {page} / {totalPages}
                                        </span>
                                        <button
                                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                                            disabled={page >= totalPages}
                                            className="rounded-lg border border-gray-200 bg-white p-1.5 disabled:opacity-40"
                                            aria-label="Next page"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                <div className="px-4 lg:px-8 pb-8">
                    <Footer />
                </div>
            </div>
        </div>
    );
}
