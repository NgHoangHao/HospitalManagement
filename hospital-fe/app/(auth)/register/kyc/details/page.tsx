import React from "react";
import { KycForm } from "@/auth/components/register/KycForm";

export default function KycDetailsPage() {
  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 antialiased">
      <KycForm />
    </div>
  );
}
