"use client";

import React, { useState } from "react";

import { Sidebar } from "@/features/department-manager/components/layout/Sidebar";
import { DashboardHeader } from "@/features/department-manager/components/layout/Header";
import { Footer } from "@/features/department-manager/components/layout/Footer";
import { cn } from "@/lib/utils";

interface DepartmentManagerPageShellProps {
  children: React.ReactNode;
  /** Extra classes for the main content wrapper. */
  contentClassName?: string;
  /** Hide the footer for screens that render their own. */
  footer?: boolean;
}

/**
 * Shared chrome for every department-manager screen: fixed sidebar, header,
 * mobile overlay and footer. Route/page components only render their content.
 */
export function DepartmentManagerPageShell({
  children,
  contentClassName,
  footer = true,
}: DepartmentManagerPageShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      <Sidebar
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main
          className={cn(
            "flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6",
            contentClassName
          )}
        >
          {children}

        </main>
        {footer && (
          <div
            className={cn(
              "px-4 sm:px-6 lg:px-7 max-w-[1600px] w-full mx-auto",
              contentClassName
            )}
          >
            <Footer />
          </div>
        )}
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
