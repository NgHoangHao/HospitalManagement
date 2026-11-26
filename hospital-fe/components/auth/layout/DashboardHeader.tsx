"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, Settings, User, ChevronDown, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { useAuthStore } from "@/stores/auth-store";
import { useSidebarStore } from "@/stores/sidebar-store";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
import { resolveAvatar } from "@/lib/avatar";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
  onLogout?: () => void;
}

export function DashboardHeader({ onMenuClick, onLogout }: DashboardHeaderProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const currentUser = useAuthStore((state) => state.user);
  const avatar = resolveAvatar(currentUser?.avatar);
  const toggleCollapsed = useSidebarStore((state) => state.toggleCollapsed);
  const { mutate: defaultLogout, isPending } = useLogout();

  const handleMenuClick = () => {
    // On laptops/desktops the sidebar is always visible by default, so the
    // menu button collapses it to give the main content the full width.
    // On smaller screens it opens the off-canvas sidebar instead.
    if (window.matchMedia("(min-width: 1024px)").matches) {
      toggleCollapsed();
    } else {
      onMenuClick?.();
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      setShowConfirm(true);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex h-full items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex shrink-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-foreground hover:bg-muted"
            onClick={handleMenuClick}
            aria-label="Toggle sidebar menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="relative hidden w-full max-w-md flex-1 md:block">
          <Search
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search anything..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 rounded-xl bg-muted/60 border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary focus-visible:border-primary"
            aria-label="Search"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-foreground hover:bg-muted rounded-xl"
            aria-label="Notifications"
          >
            <Bell
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-foreground hover:bg-muted rounded-xl"
            aria-label="Settings"
          >
            <Settings
              className="h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
          </Button>

          <div className="flex items-center gap-3 ml-2 pl-3 border-l border-border">
            <Avatar>
              {avatar ? (
                <AvatarImage src={avatar} alt={currentUser?.fullName || "Admin"} />
              ) : null}
              <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                {currentUser?.fullName
                  ? currentUser.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()
                  : "JC"}
              </AvatarFallback>
            </Avatar>
            <div className="text-left hidden sm:block min-w-0 max-w-[140px]">
              <p className="text-sm font-semibold text-foreground leading-tight truncate">
                {currentUser?.fullName || "James Curtis"}
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                {currentUser?.roles?.[0] || "Admin"}
              </p>
            </div>
            {/* Base UI DropdownMenu: Trigger renders its own button, wrap in DropdownMenu without asChild */}
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors outline-none"
                aria-label="User menu"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 rounded-xl border-border"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {currentUser?.fullName || "James Curtis"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {currentUser?.email || "james.curtis@medlink.com"}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={() => router.push("/admin/profile")}
                    className="cursor-pointer focus:bg-muted focus:text-foreground"
                  >
                    <User
                      className="mr-2 h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="focus:bg-muted focus:text-foreground">
                    <Settings
                      className="mr-2 h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={isPending}
                    className="text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                  >
                    {isPending ? "Logging out..." : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {!onLogout && (
        <LogoutConfirmDialog
          open={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={() => defaultLogout()}
          isLoading={isPending}
        />
      )}
    </header>
  );
}
