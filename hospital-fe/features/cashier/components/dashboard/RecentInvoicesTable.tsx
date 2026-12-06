'use client';

import Link from 'next/link';
import {
    InvoiceStatus,
    RecentInvoice,
} from '@/features/cashier/types/dashboard';

interface RecentInvoicesTableProps {
    invoices: RecentInvoice[];
}

function StatusBadge({
    status,
}: {
    status: InvoiceStatus;
}) {
    const styles: Record<InvoiceStatus, string> = {
        Paid: 'bg-emerald-50 text-emerald-600',
        Pending: 'bg-amber-50 text-amber-600',
        'Awaiting cash': 'bg-sky-50 text-sky-700',
        Partial: 'bg-indigo-50 text-indigo-600',
        Overdue: 'bg-rose-50 text-rose-600',
        Cancelled: 'bg-slate-100 text-slate-600',
        Refunded: 'bg-purple-50 text-purple-600',
        Failed: 'bg-rose-50 text-rose-600',
    };

    return (
        <span
            className={`px-3 py-1 text-xs rounded-full font-medium ${styles[status] ?? 'bg-gray-100 text-gray-600'}`}
        >
            {status}
        </span>
    );
}

export function RecentInvoicesTable({
    invoices,
}: RecentInvoicesTableProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-800">
                    Recent Invoices
                </h2>

                <Link
                    href="/cashier/invoice-management"
                    className="text-sm font-medium text-teal-600 hover:underline"
                >
                    View All
                </Link>
            </div>

            {invoices.length === 0 ? (
                <div className="py-10 text-center text-sm text-gray-400">
                    No invoices found
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-sm font-medium text-gray-500 border-b border-gray-100">
                                <th className="pb-3">Invoice Code</th>
                                <th className="pb-3">Patient</th>
                                <th className="pb-3">Amount</th>
                                <th className="pb-3">Status</th>
                            </tr>
                        </thead>

                        <tbody className="text-sm divide-y divide-gray-50">
                            {invoices.map((invoice) => (
                                <tr
                                    key={invoice.id}
                                    className="hover:bg-gray-50/50"
                                >
                                    <td className="py-4">
                                        <Link
                                            href={`/cashier/invoice-management/${invoice.id}`}
                                            className="text-teal-600 font-medium hover:underline"
                                        >
                                            {invoice.code}
                                        </Link>
                                    </td>

                                    <td className="py-4 text-gray-700">
                                        {invoice.patient}
                                    </td>

                                    <td className="py-4 font-semibold text-gray-800">
                                        {invoice.amount}
                                    </td>

                                    <td className="py-4">
                                        <StatusBadge status={invoice.status} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
