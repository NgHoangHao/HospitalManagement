"use client";

import React from "react";
import { DoctorSidebar } from "@/doctor/components/layout/DoctorSidebar";
import { DoctorHeader } from "@/doctor/components/layout/DoctorHeader";
import { DoctorStatus } from "@/features/doctor/types";
import { useDoctorMe, useDoctorQueue, useDoctorStatus, useUpdateDoctorStatus } from "@/features/doctor/hooks/useDoctorData";
import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/auth/types/auth";
import { toast } from "sonner";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: me, isLoading } = useDoctorMe();
  const { data: status = "on_duty" } = useDoctorStatus();
  const { data: queue = [] } = useDoctorQueue();
  const updateStatus = useUpdateDoctorStatus();

  const profile = me?.profile ?? {
    id: "",
    name: isLoading ? "Loading..." : "Doctor",
    title: "",
    specialty: "",
    department: "",
    room: "",
    avatarUrl: "",
    licenseNumber: "",
    status,
    phone: "",
    email: "",
    experienceYears: 0,
    consultationFee: 0,
  };

  const waitingCount = queue.filter((p) => p.status === "waiting").length;

  const handleStatusChange = (next: DoctorStatus) => {
    updateStatus.mutate(next, {
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <RoleGuard allowedRoles={[Role.DOCTOR]}>
      <div className="min-h-screen bg-background text-foreground flex antialiased">
        {/* Sidebar Navigation */}
        <DoctorSidebar
          status={status}
          onStatusChange={handleStatusChange}
          waitingCount={waitingCount}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <DoctorHeader profile={{ ...profile, status }} />
          <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
