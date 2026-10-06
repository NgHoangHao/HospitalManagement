import React from 'react';
import { InvoiceDetailData } from '@/features/cashier/types/invoice-detail';

interface InvoiceSummaryCardProps {
    data: InvoiceDetailData;
}

export function InvoiceSummaryCard({ data }: InvoiceSummaryCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="grid grid-cols-[100px_1fr] gap-y-3 relative">
                <div className="text-sm text-gray-500">Invoice No.</div>
                <div className="text-sm font-bold text-gray-900">{data.invoiceNo}</div>
                
                <div className="text-sm text-gray-500">Receipt No.</div>
                <div className="text-sm font-bold text-gray-900">{data.receiptNo}</div>
                
                <div className="text-sm text-gray-500">Date</div>
                <div className="text-sm font-bold text-gray-900">{data.date}</div>

                <div className="absolute right-0 top-0">
                    <span className="px-3 py-1 bg-[#e6f7ec] text-[#149f87] text-xs font-medium rounded-full">
                        {data.status}
                    </span>
                </div>
            </div>
        </div>
    );
}
