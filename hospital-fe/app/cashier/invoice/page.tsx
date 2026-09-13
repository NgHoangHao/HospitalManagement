'use client';

import {
    useMemo,
    useState,
} from 'react';

import {
    InvoiceStatus,
    PaymentStatus,
} from '@/src/cashier/types/invoice';

import {
    InvoiceHeader,
} from '@/components/cashier/invoices/InvoiceHeader';

import {
    InvoiceFilters,
} from '@/components/cashier/invoices/InvoiceFilters';

import {
    InvoiceTable,
} from '@/components/cashier/invoices/InvoiceTable';

import {
    useInvoices,
} from '@/src/cashier/hooks/useInvoices';


export default function InvoiceListPage() {

    const {
        invoices,
        loading,
    } = useInvoices();


    const [search, setSearch] =
        useState('');


    const [status, setStatus] =
        useState<
            InvoiceStatus | 'All Status'
        >('All Status');


    const [
        paymentStatus,
        setPaymentStatus,
    ] = useState<
        PaymentStatus | 'All'
    >('All');


    const filteredInvoices = useMemo(() => {

        return invoices.filter(
            (invoice) => {

                const matchesSearch =
                    invoice.id
                        .toLowerCase()
                        .includes(
                            search.toLowerCase()
                        )
                    ||
                    invoice.patient
                        .toLowerCase()
                        .includes(
                            search.toLowerCase()
                        )
                    ||
                    invoice.department
                        .toLowerCase()
                        .includes(
                            search.toLowerCase()
                        );


                const matchesStatus =
                    status === 'All Status'
                    ||
                    invoice.status === status;


                const matchesPaymentStatus =
                    paymentStatus === 'All'
                    ||
                    invoice.paymentStatus ===
                        paymentStatus;


                return (
                    matchesSearch
                    &&
                    matchesStatus
                    &&
                    matchesPaymentStatus
                );
            }
        );

    }, [
        invoices,
        search,
        status,
        paymentStatus,
    ]);


    const handleGenerateInvoice = () => {

        console.log(
            'Generate Invoice clicked'
        );

    };


    if (loading) {

        return (
            <div className="flex items-center justify-center min-h-screen">

                <span className="text-gray-500">
                    Loading invoices...
                </span>

            </div>
        );

    }


    return (

        <div className="flex h-screen bg-gray-50/50 font-sans">

            <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">

                {/* Header */}
                <InvoiceHeader />


                {/* Content */}
                <div className="flex-1 overflow-auto p-8">

                    <div className="max-w-[1200px] mx-auto">

                        <h2 className="text-[22px] font-bold text-gray-800 mb-6">
                            Invoice List
                        </h2>


                        {/* Filters */}
                        <InvoiceFilters

                            search={search}

                            status={status}

                            paymentStatus={
                                paymentStatus
                            }

                            onSearchChange={
                                setSearch
                            }

                            onStatusChange={
                                setStatus
                            }

                            onPaymentStatusChange={
                                setPaymentStatus
                            }

                            onGenerateInvoice={
                                handleGenerateInvoice
                            }

                        />


                        {/* Table */}
                        <InvoiceTable
                            invoices={
                                filteredInvoices
                            }
                        />

                    </div>

                </div>

            </main>

        </div>
    );
}