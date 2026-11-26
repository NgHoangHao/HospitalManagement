"use client";

import React from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Role } from "@/auth/types/auth";
import { PatientPageShell } from "@/features/patient/components/layout/PatientPageShell";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={[Role.PATIENT]}>
      <PatientPageShell>{children}</PatientPageShell>
    </RoleGuard>
  );
}
