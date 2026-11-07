'use client';

import {
    Search,
} from 'lucide-react';

import {
    InvoiceStatus,
} from '@/features/cashier/types/invoice';

interface InvoiceFiltersProps {

    search: string;

    status:
        | InvoiceStatus
        | 'All Status';

    fromDate: string;

    toDate: string;

    onSearchChange: (
        value: string
    ) => void;

    onStatusChange: (
        value:
            | InvoiceStatus
            | 'All Status'
    ) => void;

    onFromDateChange: (
        value: string
    ) => void;

    onToDateChange: (
        value: string
    ) => void;
}

export function InvoiceFilters({
    search,
    status,
    fromDate,
    toDate,
    onSearchChange,
    onStatusChange,
    onFromDateChange,
    onToDateChange,
}: InvoiceFiltersProps) {

    return (
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">

            {/* Left Controls */}
            <div className="flex flex-wrap items-center gap-4">

                {/* From date */}
                <div className="flex flex-col gap-2">

                    <span className="text-[13px] font-semibold text-gray-400">
                        From
                    </span>

                    <input
                        type="date"
                        value={fromDate}
                        max={toDate || undefined}
                        onChange={(event) =>
                            onFromDateChange(
                                event.target.value
                            )
                        }
                        className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 shadow-sm outline-none"
                    />

                </div>

                {/* To date */}
                <div className="flex flex-col gap-2">

                    <span className="text-[13px] font-semibold text-gray-400">
                        To
                    </span>

                    <input
                        type="date"
                        value={toDate}
                        min={fromDate || undefined}
                        onChange={(event) =>
                            onToDateChange(
                                event.target.value
                            )
                        }
                        className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 shadow-sm outline-none"
                    />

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
                            Partial
                        </option>

                        <option>
                            Cancelled
                        </option>

                        <option>
                            Refunded
                        </option>

                        <option>
                            Failed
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


                {/* Invoices are generated by the backend when a visit is confirmed. */}
                <span className="rounded-lg bg-teal-50 px-3 py-2 text-[12px] font-medium text-teal-700">
                    Invoices are generated automatically when a doctor confirms a visit
                </span>

            </div>

        </div>
    );
}
