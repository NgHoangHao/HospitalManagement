import React from 'react';
import { Phone } from 'lucide-react';
import { PatientInfo } from '@/features/cashier/types/invoice-detail';

interface PatientInfoCardProps {
    patient: PatientInfo;
}

export function PatientInfoCard({ patient }: PatientInfoCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-5">
                PATIENT INFORMATION
            </h3>
            
            <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#149f87] text-white flex items-center justify-center text-lg font-medium shrink-0">
                    {patient.initials}
                </div>
                <div>
                    <div className="font-bold text-gray-900 text-base mb-1">{patient.name}</div>
                    <div className="flex items-center text-sm text-gray-500 mb-1.5 divide-x divide-gray-300">
                        <span className="pr-3">{patient.gender}, {patient.age} Y</span>
                        <span className="pl-3">UHID: {patient.uhid}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{patient.phone}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
