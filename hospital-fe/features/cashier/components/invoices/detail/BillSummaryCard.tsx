import React from 'react';
import { InvoiceDetailData } from '@/features/cashier/types/invoice-detail';

interface BillSummaryCardProps {
    items: InvoiceDetailData['items'];
    details: InvoiceDetailData['paymentDetails'];
}

export function BillSummaryCard({ items, details }: BillSummaryCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-5">
                BILL SUMMARY
            </h3>
            
            <div className="mb-4">
                <div className="flex justify-between items-center text-sm font-bold text-gray-500 mb-4 border-b border-gray-100 pb-3">
                    <span>Item</span>
                    <span>Amount</span>
                </div>
                
                <div className="space-y-4 text-sm text-gray-900 mb-6">
                    {items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center">
                            <span>{item.name}</span>
                            <span>${item.amount.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-3 text-sm pt-4 border-t border-gray-100 mb-4">
                <div className="flex justify-between items-center text-gray-500">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-900">${details.invoiceAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                    <span>Discount</span>
                    <span className="font-medium text-gray-900">-${details.discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                    <span>Tax (5%)</span>
                    <span className="font-medium text-gray-900">${details.tax.toFixed(2)}</span>
                </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-bold text-[#149f87] text-base">${details.totalAmount.toFixed(2)}</span>
            </div>
        </div>
    );
}
