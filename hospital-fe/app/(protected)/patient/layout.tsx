"use client";

import React, { useState } from "react";
import { PatientSidebar } from "@/components/patient/layout/PatientSidebar";
import { PatientHeader } from "@/components/patient/layout/PatientHeader";
import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/auth/types/auth";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <RoleGuard allowedRoles={[Role.PATIENT]}>
      <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Backdrop for mobile drawer */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity lg:hidden ${
          sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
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
    </RoleGuard>
  );
}
