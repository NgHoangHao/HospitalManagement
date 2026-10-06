'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InvoiceStatus, PaymentStatus } from '@/features/cashier/types/invoice';
import { InvoiceHeader } from '@/cashier/components/invoices/InvoiceHeader';
import { InvoiceFilters } from '@/cashier/components/invoices/InvoiceFilters';
import { InvoiceTable } from '@/cashier/components/invoices/InvoiceTable';
import { useInvoices } from '@/features/cashier/hooks/useInvoices';
import { Sidebar } from '@/components/cashier/layout/Sidebar';
import { DashboardHeader } from '@/components/cashier/layout/Header';
import { Footer } from '@/components/cashier/layout/Footer';

export default function InvoiceListPage() {
    const router = useRouter();
    const { invoices, loading } = useInvoices();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<InvoiceStatus | 'All Status'>('All Status');
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | 'All'>('All');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const filteredInvoices = useMemo(() => {
        return invoices.filter((invoice) => {
            const matchesSearch =
                invoice.id.toLowerCase().includes(search.toLowerCase()) ||
                invoice.patient.toLowerCase().includes(search.toLowerCase()) ||
                invoice.department.toLowerCase().includes(search.toLowerCase());

            const matchesStatus = status === 'All Status' || invoice.status === status;
            const matchesPaymentStatus = paymentStatus === 'All' || invoice.paymentStatus === paymentStatus;

            return matchesSearch && matchesStatus && matchesPaymentStatus;
        });
    }, [invoices, search, status, paymentStatus]);

    const handleGenerateInvoice = () => {
        router.push('/cashier/invoice-management/create');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <span className="text-gray-500">Loading invoices...</span>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#FAFAFB] font-sans">
            <Sidebar className={`lg:block ${mobileMenuOpen ? 'block' : 'hidden'}`} />
            
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                <DashboardHeader onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />

                <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">
                    {/* Header */}
                    {/* <InvoiceHeader /> */}

                    {/* Content */}
                    <div className="flex-1 overflow-auto p-4 lg:p-8">
                        <div className="max-w-[1200px] mx-auto">
                            <h2 className="text-[22px] font-bold text-gray-800 mb-6">
                                Invoice List
                            </h2>

                            {/* Filters */}
                            <InvoiceFilters
                                search={search}
                                status={status}
                                paymentStatus={paymentStatus}
                                onSearchChange={setSearch}
                                onStatusChange={setStatus}
                                onPaymentStatusChange={setPaymentStatus}
                                onGenerateInvoice={handleGenerateInvoice}
                            />

                            {/* Table */}
                            <InvoiceTable
                                invoices={filteredInvoices}
                            />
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