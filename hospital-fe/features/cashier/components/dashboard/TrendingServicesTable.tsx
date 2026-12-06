'use client';

import { TrendingService } from '@/features/cashier/types/dashboard';

interface TrendingServicesTableProps {
    services: TrendingService[];
}

export function TrendingServicesTable({
    services,
}: TrendingServicesTableProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-800">
                    Trending Services
                </h2>

                <span className="text-sm text-gray-500 border border-gray-200 rounded-lg px-2 py-1">
                    Top 5
                </span>
            </div>

            {services.length === 0 ? (
                <div className="py-10 text-center text-sm text-gray-400">
                    No billed services yet
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                                <th className="pb-3">Service</th>
                                <th className="pb-3">Count</th>
                                <th className="pb-3 text-right">Revenue</th>
                            </tr>
                        </thead>

                        <tbody className="text-sm divide-y divide-gray-50">
                            {services.map((service) => (
                                <tr
                                    key={service.name}
                                    className="hover:bg-gray-50/50"
                                >
                                    <td className="py-3 text-gray-700">
                                        {service.name}
                                    </td>

                                    <td className="py-3 text-gray-500">
                                        {service.count}
                                    </td>

                                    <td className="py-3 font-semibold text-gray-800 text-right">
                                        {service.revenue}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
