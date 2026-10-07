import React from 'react';
import { InvoiceDetailData } from '@/features/cashier/types/invoice-detail';

interface PaymentDetailsCardProps {
    details: InvoiceDetailData['paymentDetails'];
}

export function PaymentDetailsCard({ details }: PaymentDetailsCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-5">
                PAYMENT DETAILS
            </h3>
            
            <div className="space-y-3 text-sm mb-4">
                <div className="flex justify-between items-center text-gray-500">
                    <span>Invoice Amount</span>
                    <span className="font-medium text-gray-900">${details.invoiceAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                    <span>Discount</span>
                    <span className="font-medium text-gray-900">${details.discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                    <span>Tax (5%)</span>
                    <span className="font-medium text-gray-900">${details.tax.toFixed(2)}</span>
                </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100 mb-4">
                <span className="font-bold text-gray-900">Total Amount</span>
                <span className="font-bold text-gray-900 text-base">${details.totalAmount.toFixed(2)}</span>
            </div>

            <div className="bg-[#ebf8f3] rounded-lg p-3 flex justify-between items-center mb-6 border border-[#c1ebd6]">
                <span className="font-bold text-[#149f87] text-sm">Amount Paid</span>
                <span className="font-bold text-[#149f87] text-base">${details.amountPaid.toFixed(2)}</span>
            </div>

            <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center text-gray-500">
                    <span>Payment Method</span>
                    <span className="font-medium text-gray-900">{details.paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                    <span>Transaction ID</span>
                    <span className="font-medium text-gray-900">{details.transactionId}</span>
                </div>
                <div className="flex justify-between items-center text-gray-500">
                    <span>Paid By</span>
                    <span className="font-medium text-gray-900">{details.paidBy}</span>
                </div>
            </div>
        </div>
    );
}
