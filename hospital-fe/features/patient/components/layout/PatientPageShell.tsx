"use client";

import React, { useState } from "react";
import { PatientSidebar } from "@/components/patient/layout/PatientSidebar";
import { PatientHeader } from "@/components/patient/layout/PatientHeader";

export { PatientSidebar } from "@/components/patient/layout/PatientSidebar";
export { PatientHeader } from "@/components/patient/layout/PatientHeader";
export { PatientNavbar } from "@/components/patient/layout/PatientNavbar";
export { PatientBottomNav } from "@/components/patient/layout/PatientBottomNav";

interface PatientPageShellProps {
  children: React.ReactNode;
}

export function PatientPageShell({ children }: PatientPageShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Backdrop for mobile drawer */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity lg:hidden ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Patient Sidebar */}
      <PatientSidebar
        className={`z-50 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Container (lg:pl-64 matching Admin layout) */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <PatientHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}

