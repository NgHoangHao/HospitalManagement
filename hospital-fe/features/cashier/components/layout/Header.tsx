"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, Settings, User, ChevronDown, LogOut, Menu } from "lucide-react";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";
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
import { resolveAvatar } from "@/lib/avatar";

export function DashboardHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const { data: currentUser } = useCurrentUser();
  const user = currentUser?.data;
  const avatar = resolveAvatar(user?.avatar);
  const displayName = user?.fullName?.trim() || "Cashier";
  const displayEmail = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-foreground hover:bg-muted"
            onClick={onMenuClick}
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="relative w-full max-w-md hidden md:block">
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

        <div className="flex items-center gap-2">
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
              {avatar ? <AvatarImage src={avatar} alt={displayName} /> : null}
              <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-foreground leading-tight">
                {displayName}
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                Cashier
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
                        {displayName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {displayEmail || "Cashier account"}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={() => {
                      setMenuOpen(false);
                      router.push("/cashier/profile");
                    }}
                    className="focus:bg-muted focus:text-foreground cursor-pointer"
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
                    onClick={() => setShowLogoutConfirm(true)}
                    variant="destructive"
                  >
                    <LogOut aria-hidden="true" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          logout();
        }}
        isLoading={isLoggingOut}
      />
    </header>
  );
}
