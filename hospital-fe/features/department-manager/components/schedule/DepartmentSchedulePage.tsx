"use client";

import Link from "next/link";
import { CalendarCog } from "lucide-react";

import { DepartmentManagerPageShell } from "@/features/department-manager/components/layout/DepartmentManagerPageShell";
import { RoomScheduleCalendarSection } from "@/features/admin/components/calendar/CalendarPage";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";

export function DepartmentSchedulePage() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const departmentId = currentUser?.data?.departmentId as string | undefined;
  const departmentName = currentUser?.data?.departmentName ?? null;

  return (
    <DepartmentManagerPageShell>
      <RoomScheduleCalendarSection
        headingAs="h1"
        title="Room Schedule"
        subtitle={
          departmentName
            ? `Manage room reservations, doctor duty shifts, and clinical schedules for ${departmentName}`
            : "Manage room reservations, doctor duty shifts, and clinical schedules"
        }
        emptyHint={
          departmentId
            ? "No active rooms are currently assigned to your department."
            : "Your account is not assigned to a department with active rooms."
        }
        departmentId={departmentId ?? "__UNASSIGNED__"}
        enabled={!userLoading}
        headerAction={
          <Link
            href="/department-manager/schedule-generation"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CalendarCog className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Schedule Generation</span>
          </Link>
        }
      />
    </DepartmentManagerPageShell>
  );
}
