'use client';

import {
    Search,
    SlidersHorizontal,
    Plus,
    ChevronDown,
} from 'lucide-react';

import {
    InvoiceStatus,
    PaymentStatus,
} from '@/features/cashier/types/invoice';

interface InvoiceFiltersProps {

    search: string;

    status:
        | InvoiceStatus
        | 'All Status';

    paymentStatus:
        | PaymentStatus
        | 'All';

    onSearchChange: (
        value: string
    ) => void;

    onStatusChange: (
        value:
            | InvoiceStatus
            | 'All Status'
    ) => void;

    onPaymentStatusChange: (
        value:
            | PaymentStatus
            | 'All'
    ) => void;

    onGenerateInvoice: () => void;
}

export function InvoiceFilters({
    search,
    status,
    paymentStatus,
    onSearchChange,
    onStatusChange,
    onPaymentStatusChange,
    onGenerateInvoice,
}: InvoiceFiltersProps) {

    return (
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">

            {/* Left Controls */}
            <div className="flex flex-wrap items-center gap-4">

                {/* Date Range */}
                <div className="flex flex-col gap-2">

                    <span className="text-[13px] font-semibold text-gray-400">
                        Date Range
                    </span>

                    <button className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 min-w-[240px] shadow-sm">

                        May 01, 2025 – May 31, 2025

                        <ChevronDown
                            size={16}
                            className="text-gray-400"
                        />

                    </button>

                </div>


                {/* Status */}
                <div className="flex flex-col gap-2">

                    <span className="text-[13px] font-semibold text-gray-400">
                        Status
                    </span>

                    <select
                        value={status}
                        onChange={(event) =>
                            onStatusChange(
                                event.target.value as
                                    | InvoiceStatus
                                    | 'All Status'
                            )
                        }
                        className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 min-w-[140px] shadow-sm outline-none"
                    >

                        <option>
                            All Status
                        </option>

                        <option>
                            Paid
                        </option>

                        <option>
                            Pending
                        </option>

                        <option>
                            Overdue
                        </option>

                    </select>

                </div>


                {/* Payment Status */}
                <div className="flex flex-col gap-2">

                    <span className="text-[13px] font-semibold text-gray-400">
                        Payment Status
                    </span>

                    <select
                        value={paymentStatus}
                        onChange={(event) =>
                            onPaymentStatusChange(
                                event.target.value as
                                    | PaymentStatus
                                    | 'All'
                            )
                        }
                        className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 min-w-[120px] shadow-sm outline-none"
                    >

                        <option>
                            All
                        </option>

                        <option>
                            Paid
                        </option>

                        <option>
                            Unpaid
                        </option>

                    </select>

                </div>

            </div>


            {/* Right Controls */}
            <div className="flex items-center gap-3">

                {/* Search */}
                <div className="relative">

                    <Search
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(
                                event.target.value
                            )
                        }
                        placeholder="Search invoice, patient..."
                        className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-teal-500 w-80 shadow-sm placeholder:text-gray-400"
                    />

                </div>


                {/* Filters */}
                <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">

                    <SlidersHorizontal
                        size={16}
                        className="text-gray-500"
                    />

                    Filters

                </button>


                {/* Generate Invoice */}
                <button
                    onClick={onGenerateInvoice}
                    className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[14px] font-medium transition-colors shadow-sm"
                >

                    <Plus size={18} />

                    Generate Invoice

                </button>

            </div>

        </div>
    );
}