"use client";

import React, { useMemo, useState } from "react";
import { DoctorSidebar } from "@/doctor/components/layout/DoctorSidebar";
import { DoctorHeader, DoctorHeaderAlert } from "@/doctor/components/layout/DoctorHeader";
import { DoctorStatus } from "@/features/doctor/types";
import {
  useDoctorMe,
  useDoctorQueue,
  useDoctorStatus,
  useDoctorTodaySchedule,
  useUpdateDoctorStatus,
} from "@/features/doctor/hooks/useDoctorData";
import { resolveDoctorLocation } from "@/features/doctor/services/doctorApiService";
import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/auth/types/auth";
import { toast } from "sonner";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: me, isLoading } = useDoctorMe();
  const { data: status = "on_duty" } = useDoctorStatus();
  const { data: queue = [] } = useDoctorQueue();
  const { data: todaySchedules = [] } = useDoctorTodaySchedule();
  const updateStatus = useUpdateDoctorStatus();

  const location = useMemo(() => resolveDoctorLocation(todaySchedules), [todaySchedules]);

  const baseProfile = me?.profile ?? {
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

  const profile = {
    ...baseProfile,
    room: baseProfile.room || location.room,
    department: baseProfile.department || location.department,
    status,
  };

  const waitingCount = queue.filter((p) => p.status === "waiting").length;

  const alerts: DoctorHeaderAlert[] = useMemo(() => {
    const items: DoctorHeaderAlert[] = [];
    for (const p of queue) {
      if (p.status === "waiting" && p.priority === "emergency") {
        items.push({
          id: `emg-${p.ticketId}`,
          title: `Emergency Ticket ${p.ticketNumber} (${p.patientName})`,
          detail: p.chiefComplaint || "Waiting in today's queue for immediate triage.",
          urgent: true,
        });
      } else if (p.status === "in_consultation") {
        items.push({
          id: `draft-${p.ticketId}`,
          title: `Consultation in progress: ${p.patientName} (${p.ticketNumber})`,
          detail: p.recordCode ? `Draft record ${p.recordCode} awaiting completion.` : "Draft record open.",
          urgent: false,
        });
      }
    }
    return items;
  }, [queue]);

  const handleStatusChange = (next: DoctorStatus) => {
    updateStatus.mutate(next, {
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <RoleGuard allowedRoles={[Role.DOCTOR]}>
      <div className="min-h-screen bg-background font-sans antialiased text-foreground">
        {/* Sidebar Navigation (Fixed desktop rail + Mobile slide-over drawer) */}
        <DoctorSidebar
          status={status}
          onStatusChange={handleStatusChange}
          waitingCount={waitingCount}
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area (lg:pl-64 matching Admin / Cashier / Department Manager / Patient) */}
        <div className="lg:pl-64 flex flex-col min-h-screen">
          <DoctorHeader
            profile={profile}
            alerts={alerts}
            waitingCount={waitingCount}
            onMenuClick={() => setMobileMenuOpen(true)}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
