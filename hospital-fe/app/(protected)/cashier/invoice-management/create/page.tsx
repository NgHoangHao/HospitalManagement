'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/cashier/layout/Sidebar';
import { DashboardHeader } from '@/components/cashier/layout/Header';
import { Footer } from '@/components/cashier/layout/Footer';
import { PatientInformationCard } from '@/cashier/components/invoices/create/PatientInformationCard';
import { InvoiceItemsCard } from '@/cashier/components/invoices/create/InvoiceItemsCard';
import { useCreateInvoice } from '@/features/cashier/hooks/useCreateInvoice';
import { ArrowRight } from 'lucide-react';

export default function CreateInvoicePage() {
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    
    const {
        patientInfo,
        items,
        notes,
        setNotes,
        addItem,
        removeItem,
        updateItem,
        subtotal,
        totalDiscount,
        tax,
        totalAmount
    } = useCreateInvoice();

    const handleCancel = () => {
        router.push('/cashier/invoice-management');
    };

    const handleNext = () => {
        // Implement next step logic here
        console.log('Next clicked');
    };

    return (
        <div className="flex min-h-screen bg-[#FAFAFB] font-sans">
            <Sidebar className={`lg:block ${mobileMenuOpen ? 'block' : 'hidden'}`} />
            
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                <DashboardHeader onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />

                <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">
                    {/* Page Header */}
                    <div className="bg-white border-b border-slate-200 px-4 lg:px-8 py-6">
                        <div className="max-w-[1200px] mx-auto">
                            <h1 className="text-[22px] font-bold text-gray-800 mb-1">Generate Invoice</h1>
                            <p className="text-gray-500 text-sm">Create a new invoice for a patient visit</p>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-auto p-4 lg:p-8">
                        <div className="max-w-[1200px] mx-auto">
                            <PatientInformationCard patient={patientInfo} />
                            
                            <InvoiceItemsCard 
                                items={items}
                                notes={notes}
                                subtotal={subtotal}
                                totalDiscount={totalDiscount}
                                tax={tax}
                                totalAmount={totalAmount}
                                onNotesChange={setNotes}
                                onAddItem={addItem}
                                onRemoveItem={removeItem}
                                onUpdateItem={updateItem}
                            />

                            {/* Footer Actions */}
                            <div className="flex justify-end gap-4 mt-8 mb-4">
                                <button 
                                    onClick={handleCancel}
                                    className="px-6 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleNext}
                                    className="px-6 py-2.5 bg-[#149f87] text-white rounded-lg text-sm font-medium hover:bg-[#11826e] transition-colors flex items-center gap-2"
                                >
                                    Next, Review
                                    <ArrowRight className="w-4 h-4" />
                                </button>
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
