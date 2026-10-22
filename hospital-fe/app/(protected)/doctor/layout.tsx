"use client";

import React, { useState, useEffect } from "react";
import { DoctorSidebar } from "@/doctor/components/layout/DoctorSidebar";
import { DoctorHeader } from "@/doctor/components/layout/DoctorHeader";
import { doctorService } from "@/features/doctor/services/doctorService";
import { DoctorProfile, DoctorStatus } from "@/features/doctor/types";
import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/auth/types/auth";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<DoctorProfile>(
    doctorService.getProfile(),
  );
  const [waitingCount, setWaitingCount] = useState<number>(0);

  useEffect(() => {
    // Initial fetch
    setProfile(doctorService.getProfile());
    const queue = doctorService.getQueue();
    setWaitingCount(queue.filter((p) => p.status === "waiting").length);

    // Refresh every 5s for live updates
    const interval = setInterval(() => {
      const q = doctorService.getQueue();
      setWaitingCount(q.filter((p) => p.status === "waiting").length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = (status: DoctorStatus) => {
    const updated = doctorService.updateStatus(status);
    setProfile(updated);
  };

  return (
    <RoleGuard allowedRoles={[Role.DOCTOR]}>
      <div className="min-h-screen bg-background text-foreground flex antialiased">
        {/* Sidebar Navigation */}
        <DoctorSidebar
          status={profile.status}
          onStatusChange={handleStatusChange}
          waitingCount={waitingCount}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <DoctorHeader profile={profile} />
          <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
