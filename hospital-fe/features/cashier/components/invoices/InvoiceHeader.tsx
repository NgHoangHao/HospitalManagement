'use client';

import {
    Bell,
    ChevronDown,
} from 'lucide-react';

export function InvoiceHeader() {
    return (
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">

            <h1 className="text-[22px] font-bold text-gray-800">
                Invoice List
            </h1>

            <div className="flex items-center gap-6">

                {/* Notification */}
                <button
                    aria-label="Notifications"
                    className="relative"
                >
                    <Bell
                        size={22}
                        className="text-gray-500"
                    />

                    <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white" />
                </button>

                {/* Profile */}
                <button className="flex items-center gap-3">

                    <div className="h-10 w-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-medium">
                        SL
                    </div>

                    <div className="flex flex-col text-left">
                        <span className="text-[15px] font-bold text-gray-800 leading-tight">
                            Sarah Lee
                        </span>

                        <span className="text-[13px] text-gray-500">
                            Cashier
                        </span>
                    </div>

                    <ChevronDown
                        size={16}
                        className="text-gray-400 ml-1"
                    />

                </button>

            </div>

        </header>
    );
}