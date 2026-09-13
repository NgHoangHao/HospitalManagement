import React from "react";
import { OcrScanner } from "@/components/auth/register/OcrScanner";

export default function KycScanPage() {
  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 antialiased">
      <div className="w-full max-w-xl">
        <OcrScanner />
      </div>
    </div>
  );
}
