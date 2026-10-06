'use client';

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
    const styles: Record<
        InvoiceStatus,
        string
    > = {
        Paid: 'bg-emerald-50 text-emerald-600',
        Pending: 'bg-amber-50 text-amber-600',
        Overdue: 'bg-rose-50 text-rose-600',
    };

    return (
        <span
            className={`px-3 py-1 text-xs rounded-full font-medium ${styles[status]}`}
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

                <button className="text-sm font-medium text-teal-600">
                    View All
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="text-left text-sm font-medium text-gray-500 border-b border-gray-100">
                            <th className="pb-3">
                                Invoice ID
                            </th>

                            <th className="pb-3">
                                Patient
                            </th>

                            <th className="pb-3">
                                Amount
                            </th>

                            <th className="pb-3">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="text-sm divide-y divide-gray-50">
                        {invoices.map((invoice) => (
                            <tr
                                key={invoice.id}
                                className="hover:bg-gray-50/50"
                            >
                                <td className="py-4">
                                    <button className="text-teal-600 font-medium">
                                        {invoice.id}
                                    </button>
                                </td>

                                <td className="py-4 text-gray-700">
                                    {invoice.patient}
                                </td>

                                <td className="py-4 font-semibold text-gray-800">
                                    {invoice.amount}
                                </td>

                                <td className="py-4">
                                    <StatusBadge
                                        status={invoice.status}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}