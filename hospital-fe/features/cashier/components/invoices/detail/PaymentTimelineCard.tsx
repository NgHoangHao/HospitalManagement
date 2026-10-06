import React from 'react';
import { CircleDot, CheckCircle2 } from 'lucide-react';
import { PaymentTimelineStep } from '@/features/cashier/types/invoice-detail';

interface PaymentTimelineCardProps {
    timeline: PaymentTimelineStep[];
}

export function PaymentTimelineCard({ timeline }: PaymentTimelineCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-6">
                PAYMENT TIMELINE
            </h3>
            
            <div className="relative space-y-6">
                {/* Vertical line behind icons */}
                <div className="absolute left-[11px] top-3 bottom-5 w-0.5 bg-[#d1f0e8] z-0"></div>

                {timeline.map((step, index) => {
                    const isLast = index === timeline.length - 1;
                    
                    return (
                        <div key={step.id} className="relative z-10 flex gap-4">
                            <div className="bg-white rounded-full mt-0.5">
                                {isLast ? (
                                    <CheckCircle2 className="w-[24px] h-[24px] text-[#149f87]" />
                                ) : (
                                    <CircleDot className="w-[24px] h-[24px] text-[#149f87]" />
                                )}
                            </div>
                            
                            <div>
                                <div className="font-bold text-sm text-gray-900 mb-0.5">{step.title}</div>
                                <div className="text-sm text-gray-400">{step.time}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
