'use client';

import {
    ArrowUp,
    Clock,
} from 'lucide-react';

import { DashboardStat } from '@/features/cashier/types/dashboard';

interface DashboardStatsProps {
    stats: DashboardStat[];
}

export function DashboardStats({
    stats,
}: DashboardStatsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {stats.map((stat) => (
                <div
                    key={stat.title}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
                >
                    <div className="text-sm font-medium text-gray-500 mb-2">
                        {stat.title}
                    </div>

                    <div className="text-3xl font-bold text-gray-800 mb-3">
                        {stat.value}
                    </div>

                    <div
                        className={`flex items-center text-sm font-medium ${
                            stat.type === 'overdue'
                                ? 'text-rose-500'
                                : 'text-emerald-600'
                        }`}
                    >
                        {stat.type === 'overdue' ? (
                            <Clock className="w-4 h-4 mr-1" />
                        ) : (
                            <ArrowUp className="w-4 h-4 mr-1" />
                        )}

                        {stat.change}
                    </div>
                </div>
            ))}
        </div>
    );
}