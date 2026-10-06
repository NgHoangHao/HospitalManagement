import React from 'react';
import { PatientInfo } from '@/features/cashier/types/create-invoice';

interface PatientInformationCardProps {
    patient: PatientInfo;
}

export function PatientInformationCard({ patient }: PatientInformationCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Patient Information</h3>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-[#149f87] text-white flex items-center justify-center text-xl font-medium">
                        {patient.initials}
                    </div>
                    <div>
                        <div className="font-bold text-gray-900 text-lg">{patient.name}</div>
                        <div className="text-gray-500 text-sm mt-1">
                            {patient.gender}, {patient.age} Y
                        </div>
                        <div className="text-gray-500 text-sm">
                            UHID: {patient.uhid}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-2 min-w-[200px]">
                    <div className="grid grid-cols-[100px_1fr] text-sm">
                        <span className="text-gray-500">Visit No.</span>
                        <span className="text-gray-900 font-medium">{patient.visitNo}</span>
                    </div>
                    <div className="grid grid-cols-[100px_1fr] text-sm">
                        <span className="text-gray-500">Visit Date</span>
                        <span className="text-gray-900 font-medium">{patient.visitDate}</span>
                    </div>
                    <div className="grid grid-cols-[100px_1fr] text-sm">
                        <span className="text-gray-500">Department</span>
                        <span className="text-gray-900 font-medium">{patient.department}</span>
                    </div>
                </div>

                <div className="flex-shrink-0">
                    <button className="px-5 py-2 border border-[#149f87] text-[#149f87] rounded-full text-sm font-medium hover:bg-[#149f87]/5 transition-colors">
                        Change Patient
                    </button>
                </div>
            </div>
        </div>
    );
}
