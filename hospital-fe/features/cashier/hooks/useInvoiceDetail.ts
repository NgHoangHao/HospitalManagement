import { useState, useEffect } from 'react';
import { InvoiceDetailData } from '../types/invoice-detail';

export const useInvoiceDetail = (invoiceId: string) => {
    const [invoiceDetail, setInvoiceDetail] = useState<InvoiceDetailData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate API call
        setLoading(true);
        setTimeout(() => {
            setInvoiceDetail({
                invoiceNo: invoiceId || 'INV-2035-0416',
                receiptNo: 'RCT-2025-0789',
                date: 'May 24, 2025, 11:15 AM',
                status: 'Paid',
                patient: {
                    id: '1',
                    initials: 'JD',
                    name: 'John Doe',
                    gender: 'Male',
                    age: 36,
                    uhid: 'UHID-000123',
                    phone: '+1 555 123 4567'
                },
                paymentDetails: {
                    invoiceAmount: 160.00,
                    discount: 0.00,
                    tax: 8.00,
                    totalAmount: 168.00,
                    amountPaid: 168.00,
                    paymentMethod: 'Card (Visa **** 4342)',
                    transactionId: 'TXN-20250124-112345',
                    paidBy: 'John Doe'
                },
                timeline: [
                    {
                        id: 't1',
                        status: 'completed',
                        title: 'Invoice Generated',
                        time: 'May 24, 2025, 10:45 AM'
                    },
                    {
                        id: 't2',
                        status: 'completed',
                        title: 'Payment Initiated',
                        time: 'May 24, 2025, 11:14 AM'
                    },
                    {
                        id: 't3',
                        status: 'completed',
                        title: 'Payment Successful',
                        time: 'May 24, 2025, 11:15 AM'
                    }
                ],
                items: [
                    { id: '1', name: 'Consultation Fee (Dr. Williams)', amount: 100.00 },
                    { id: '2', name: 'X-Ray Knee', amount: 45.00 },
                    { id: '3', name: 'Pain Relief Medicine', amount: 15.00 }
                ]
            });
            setLoading(false);
        }, 500);
    }, [invoiceId]);

    return { invoiceDetail, loading };
};
