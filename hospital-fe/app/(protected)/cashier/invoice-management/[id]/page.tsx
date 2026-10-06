'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { Sidebar } from '@/components/cashier/layout/Sidebar';
import { DashboardHeader } from '@/components/cashier/layout/Header';
import { Footer } from '@/components/cashier/layout/Footer';
import { useInvoiceDetail } from '@/features/cashier/hooks/useInvoiceDetail';
import { InvoiceSummaryCard } from '@/cashier/components/invoices/detail/InvoiceSummaryCard';
import { PatientInfoCard } from '@/cashier/components/invoices/detail/PatientInfoCard';
import { PaymentDetailsCard } from '@/cashier/components/invoices/detail/PaymentDetailsCard';
import { PaymentTimelineCard } from '@/cashier/components/invoices/detail/PaymentTimelineCard';
import { BillSummaryCard } from '@/cashier/components/invoices/detail/BillSummaryCard';

export default function InvoiceDetailPage() {
    const params = useParams();
    const router = useRouter();
    const invoiceId = params.id as string;
    
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { invoiceDetail, loading } = useInvoiceDetail(invoiceId);

    if (loading || !invoiceDetail) {
        return (
            <div className="flex min-h-screen bg-[#FAFAFB] font-sans">
                <Sidebar className={`lg:block ${mobileMenuOpen ? 'block' : 'hidden'}`} />
                <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                    <DashboardHeader onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />
                    <main className="flex-1 flex items-center justify-center bg-[#f8fafc]">
                        <span className="text-gray-500">Loading invoice details...</span>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#FAFAFB] font-sans">
            <Sidebar className={`lg:block ${mobileMenuOpen ? 'block' : 'hidden'}`} />
            
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                <DashboardHeader onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />

                <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">
                    {/* Page Header */}
                    <div className="bg-white border-b border-slate-200 px-4 lg:px-8 py-6">
                        <div className="max-w-[1200px] mx-auto">
                            <h1 className="text-[22px] font-bold text-gray-800 mb-1">Invoice Detail</h1>
                            <p className="text-gray-500 text-sm">{invoiceDetail.invoiceNo}</p>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-auto p-4 lg:p-8">
                        <div className="max-w-[1200px] mx-auto">
                            
                            {/* Action Bar */}
                            <div className="flex justify-between items-center mb-6">
                                <button 
                                    onClick={() => router.push('/cashier/invoice-management')}
                                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 font-medium text-sm transition-colors"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    Back to Invoice List
                                </button>
                                
                                <div className="flex items-center gap-3">
                                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-slate-50 transition-colors">
                                        <Printer className="w-4 h-4" />
                                        Print
                                    </button>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-[#149f87] text-white rounded-lg text-sm font-medium hover:bg-[#11826e] transition-colors">
                                        <Download className="w-4 h-4" />
                                        Download PDF
                                    </button>
                                </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Left Column */}
                                <div className="lg:col-span-7 flex flex-col gap-6">
                                    <InvoiceSummaryCard data={invoiceDetail} />
                                    <PatientInfoCard patient={invoiceDetail.patient} />
                                    <PaymentDetailsCard details={invoiceDetail.paymentDetails} />
                                </div>
                                
                                {/* Right Column */}
                                <div className="lg:col-span-5 flex flex-col gap-6">
                                    <PaymentTimelineCard timeline={invoiceDetail.timeline} />
                                    <BillSummaryCard items={invoiceDetail.items} details={invoiceDetail.paymentDetails} />
                                </div>
                            </div>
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
