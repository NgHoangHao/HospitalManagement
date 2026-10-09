"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Scan, FileText, ArrowRight, ShieldCheck, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RegisterBrand } from "@/auth/components/register/RegisterBrand";

export default function KycSelectionPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 antialiased">
      <div className="w-full max-w-xl space-y-6">
        {/* Top Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <RegisterBrand />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-xs font-semibold text-[#2fa79d]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Step 2 of 3: Identity Verification (KYC)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            Verify Your Identity
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Complete your Identity Verification (KYC) to unlock full access to online medical booking, electronic health records, and prescription tracking.
          </p>
        </div>

        {/* Selection Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Option A: CCCD Scan */}
          <Card
            onClick={() => router.push("/register/kyc/scan")}
            className="group relative cursor-pointer overflow-hidden border-2 border-slate-200 hover:border-[#38BDB3] transition-all duration-300 hover:shadow-md bg-white rounded-2xl"
          >
            <div className="absolute top-0 right-0 bg-[#38BDB3] text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              Recommended
            </div>
            <CardContent className="p-6 flex flex-col justify-between h-full space-y-4">
              <div className="space-y-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#38BDB3] group-hover:scale-105 transition-transform duration-300">
                  <Scan className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800 group-hover:text-[#38BDB3] transition-colors">
                  Scan National ID (CCCD)
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Use your device camera to automatically extract CCCD details with OCR AI scanning.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-[#38BDB3] group-hover:translate-x-1 transition-transform">
                <span>Scan CCCD</span>
                <ArrowRight className="h-4 w-4 ml-1" />
              </div>
            </CardContent>
          </Card>

          {/* Option B: Manual Entry */}
          <Card
            onClick={() => router.push("/register/kyc/details")}
            className="group relative cursor-pointer overflow-hidden border-2 border-slate-200 hover:border-slate-400 transition-all duration-300 hover:shadow-md bg-white rounded-2xl"
          >
            <CardContent className="p-6 flex flex-col justify-between h-full space-y-4">
              <div className="space-y-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:scale-105 transition-transform duration-300">
                  <FileText className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800 transition-colors">
                  Manual Information Entry
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Fill in your identity card number, full name, date of birth, and address manually.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-slate-600 group-hover:translate-x-1 transition-transform">
                <span>Enter Manually</span>
                <ArrowRight className="h-4 w-4 ml-1" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Skip Option */}
        <div className="pt-2 text-center flex flex-col items-center space-y-2">
          <Button
            variant="ghost"
            onClick={() => router.push("/patient/dashboard")}
            className="text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 rounded-full px-6 font-semibold"
          >
            <Clock className="h-3.5 w-3.5 mr-1.5" />
            Verify Later
          </Button>
          <p className="text-[11px] text-slate-400">
            Note: Account services will remain restricted until identity verification is completed.
          </p>
        </div>
      </div>
    </div>
  );
}
