"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { useSidebarStore } from "@/stores/sidebar-store";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { cn } from "@/lib/utils";

interface AdminPageShellProps {
  children: React.ReactNode;
  /** Extra content rendered inside <main>, after the page body. */
  footer?: boolean;
  /** Skip the default max-width/padding wrapper when a page needs its own layout. */
  bare?: boolean;
}

/**
 * Shared chrome for every admin screen: fixed left sidebar, header, mobile overlay
 * and the optional footer. Pages only render their own content.
 */
export function AdminPageShell({ children, footer = true, bare = false }: AdminPageShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);
  const { mutate: logout, isPending } = useLogout();

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      <Sidebar
        onLogout={() => setShowLogoutConfirm(true)}
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"
        )}
      />

      <div
        className={cn(
          "flex flex-col min-h-screen transition-[padding-left] duration-300",
          collapsed ? "lg:pl-0" : "lg:pl-64"
        )}
      >
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        {bare ? (
          children
        ) : (
          <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
            {children}
            {footer && <Footer />}
          </main>
        )}
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          logout();
          setShowLogoutConfirm(false);
        }}
        isLoading={isPending}
      />
    </div>
  );
}
