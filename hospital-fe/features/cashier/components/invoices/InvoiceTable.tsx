'use client';

import {
    MoreVertical,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Invoice } from '@/features/cashier/types/invoice';

import { InvoiceStatusBadge } from './InvoiceStatusBadge';

interface InvoiceTableProps {
    invoices: Invoice[];
}

export function InvoiceTable({
    invoices,
}: InvoiceTableProps) {
    const router = useRouter();

    if (invoices.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-500">
                No invoices found.
            </div>
        );
    }

    return (
        <div className="bg-white rounded-[12px] shadow-sm border border-gray-200/60 overflow-x-auto">

            <table className="w-full text-left border-collapse">

                <thead>

                    <tr className="border-b border-gray-100 bg-white">

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 w-40">
                            Invoice No.
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Date
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Patient
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Department
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Amount
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Status
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Payment Status
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 text-center w-24">
                            Actions
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {invoices.map((invoice) => (

                        <tr
                            key={invoice.id}
                            onClick={() => router.push(`/cashier/invoice-management/${invoice.id}`)}
                            className="hover:bg-gray-50/50 transition-colors bg-white cursor-pointer"
                        >

                            <td className="py-4 px-6 text-[14px] font-bold text-teal-600">
                                {invoice.id}
                            </td>

                            <td className="py-4 px-6 text-[14px] text-gray-500">
                                {invoice.date}
                            </td>

                            <td className="py-4 px-6 text-[14px] font-bold text-gray-800">
                                {invoice.patient}
                            </td>

                            <td className="py-4 px-6 text-[14px] text-gray-400">
                                {invoice.department}
                            </td>

                            <td className="py-4 px-6 text-[14px] font-bold text-gray-800">
                                {invoice.amount}
                            </td>


                            {/* Invoice Status */}
                            <td className="py-4 px-6">

                                <InvoiceStatusBadge
                                    status={invoice.status}
                                />

                            </td>


                            {/* Payment Status */}
                            <td className="py-4 px-6">

                                <InvoiceStatusBadge
                                    status={invoice.paymentStatus}
                                />

                            </td>


                            {/* Actions */}
                            <td className="py-4 px-6 text-center">

                                <div className="flex justify-center">

                                    <button
                                        aria-label={`Actions for ${invoice.id}`}
                                        className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-md hover:bg-gray-100"
                                    >

                                        <MoreVertical
                                            size={18}
                                        />

                                    </button>

                                </div>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}