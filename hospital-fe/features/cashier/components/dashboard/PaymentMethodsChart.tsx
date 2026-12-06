'use client';

import {
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from 'recharts';

import { PaymentMethod } from '@/features/cashier/types/dashboard';

interface PaymentMethodsChartProps {
    data: PaymentMethod[];
}

export function PaymentMethodsChart({
    data,
}: PaymentMethodsChartProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">
                Payment Methods
            </h2>

            {data.length === 0 ? (
                <div className="flex h-[220px] items-center justify-center text-sm text-gray-400">
                    No successful payments yet
                </div>
            ) : (
                <div className="flex flex-col items-center">
                <div className="h-[180px] w-full relative mb-4">
                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {data.map((entry) => (
                                    <Cell
                                        key={entry.name}
                                        fill={entry.color}
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                formatter={(value) => [
                                    `${value ?? 0}%`,
                                    'Share',
                                ]}
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow:
                                        '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="w-full space-y-3">
                    {data.map((method) => (
                        <div
                            key={method.name}
                            className="flex items-center justify-between text-sm"
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{
                                        backgroundColor:
                                            method.color,
                                    }}
                                />

                                <span className="text-gray-600">
                                    {method.name}
                                </span>

                                <span className="text-gray-400">
                                    {method.value}%
                                </span>
                            </div>

                            <span className="font-semibold text-gray-800">
                                {method.amount}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            )}
        </div>
    );
}