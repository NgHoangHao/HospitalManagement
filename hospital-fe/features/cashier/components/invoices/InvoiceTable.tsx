'use client';

import { useRouter } from 'next/navigation';

import {
    Invoice,
    formatInvoiceDate,
} from '@/features/cashier/types/invoice';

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

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 w-48">
                            Invoice No.
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Date
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Patient
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Services
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 text-right">
                            Amount
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 text-right">
                            Paid
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Status
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Payment
                        </th>

                        <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">
                            Method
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
                                {invoice.invoiceCode ?? invoice.id}
                            </td>

                            <td className="py-4 px-6 text-[14px] text-gray-500">
                                {formatInvoiceDate(invoice.date)}
                            </td>

                            <td className="py-4 px-6 text-[14px] font-bold text-gray-800">
                                {invoice.patient}
                            </td>

                            <td className="py-4 px-6 text-[14px] text-gray-500">
                                {invoice.serviceCount} {invoice.serviceCount === 1 ? 'item' : 'items'}
                            </td>

                            <td className="py-4 px-6 text-[14px] font-bold text-gray-800 text-right">
                                {invoice.amount}
                            </td>

                            <td className="py-4 px-6 text-[14px] text-gray-500 text-right">
                                {invoice.paidAmount}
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

                            {/* Preferred payment method chosen by the cashier */}
                            <td className="py-4 px-6 text-[13px]">
                                {invoice.preferredPaymentMethod === 'CASH' ? (
                                    <span className="font-semibold text-teal-700">Cash</span>
                                ) : invoice.preferredPaymentMethod === 'BANK_TRANSFER' ? (
                                    <span className="font-semibold text-sky-700">Bank transfer</span>
                                ) : (
                                    <span className="text-gray-400">Not set</span>
                                )}
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}
