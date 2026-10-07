'use client';

import {
    BarChart2,
    CreditCard,
    Eye,
    FileText,
    RotateCcw,
} from 'lucide-react';

const actions = [
    {
        label: 'Generate Invoice',
        icon: FileText,
    },
    {
        label: 'Receive Payment',
        icon: CreditCard,
    },
    {
        label: 'Refund Payment',
        icon: RotateCcw,
    },
    {
        label: 'Check Outstanding',
        icon: Eye,
    },
    {
        label: 'End of Day Report',
        icon: BarChart2,
    },
];

export function DashboardQuickActions() {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <button
                            key={action.label}
                            className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]"
                        >
                            <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                                <Icon className="w-5 h-5" />
                            </div>

                            <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 text-center">
                                {action.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}