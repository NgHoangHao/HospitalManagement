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

interface CollectionOverviewChartProps {
    data: CollectionData[];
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

                <button className="flex items-center gap-1 text-sm text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5">
                    This Week
                </button>
            </div>

            <div className="h-[250px] w-full">
                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >
                    <LineChart
                        data={data}
                        margin={{
                            top: 5,
                            right: 10,
                            left: -20,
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
                            tickFormatter={(value: number) =>
                                `$${value / 1000}k`
                            }
                        />

                        <Tooltip
                            contentStyle={{
                                borderRadius: '8px',
                                border: 'none',
                                boxShadow:
                                    '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            }}
                            formatter={(value) => [
                                `$${value ?? 0}`,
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
            </div>
        </div>
    );
}