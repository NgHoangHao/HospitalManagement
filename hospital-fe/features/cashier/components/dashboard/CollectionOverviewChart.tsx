'use client';

import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import { CollectionData } from '@/features/cashier/types/dashboard';
import { formatCurrency } from '@/features/cashier/types/invoice';

interface CollectionOverviewChartProps {
    data: CollectionData[];
}

function formatCompactVnd(value: number): string {
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (value >= 1_000) {
        return `${Math.round(value / 1_000)}k`;
    }
    return String(value);
}

export function CollectionOverviewChart({
    data,
}: CollectionOverviewChartProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-800">
                    Collection Overview
                </h2>

                <span className="text-sm text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5">
                    Last 7 Days
                </span>
            </div>

            <div className="h-[250px] w-full">
                {data.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                        No payment collections recorded in the last 7 days
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={data}
                            margin={{
                                top: 5,
                                right: 10,
                                left: 0,
                                bottom: 0,
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical
                                horizontal={false}
                                stroke="#f0f0f0"
                            />

                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{
                                    fill: '#9ca3af',
                                    fontSize: 12,
                                }}
                                dy={10}
                            />

                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{
                                    fill: '#9ca3af',
                                    fontSize: 12,
                                }}
                                tickFormatter={formatCompactVnd}
                            />

                            <Tooltip
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow:
                                        '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                }}
                                formatter={(value) => [
                                    formatCurrency(Number(value ?? 0)),
                                    'Collection',
                                ]}
                            />

                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#0d9488"
                                strokeWidth={3}
                                dot={{
                                    r: 4,
                                    strokeWidth: 2,
                                    fill: '#fff',
                                    stroke: '#0d9488',
                                }}
                                activeDot={{
                                    r: 6,
                                    fill: '#0d9488',
                                    stroke: '#fff',
                                }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
