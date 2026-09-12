"use client";

import React, { useState } from "react";
import {
  Search,
  Bell,
  Settings,
  User,
  ChevronDown,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DashboardHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-denim-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-denim-800 hover:bg-denim-50"
            onClick={onMenuClick}
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>

          <div className="hidden lg:block">
            <h1 className="text-xl font-bold text-denim-950 tracking-tight">Dashboard</h1>
            <p className="text-xs text-muted-foreground font-medium">Hello James, welcome back!</p>
          </div>
        </div>

        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-denim-400" aria-hidden="true" />
          <Input
            placeholder="Search anything..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 rounded-xl bg-denim-50/60 border-denim-200 text-denim-950 placeholder:text-muted-foreground focus-visible:ring-denim-500 focus-visible:border-denim-500"
            aria-label="Search"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative text-denim-800 hover:bg-denim-50 rounded-xl" aria-label="Notifications">
            <Bell className="h-5 w-5 text-denim-700" aria-hidden="true" />
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
          </Button>

          <Button variant="ghost" size="icon" className="text-denim-800 hover:bg-denim-50 rounded-xl" aria-label="Settings">
            <Settings className="h-5 w-5 text-denim-700" aria-hidden="true" />
          </Button>

          <div className="flex items-center gap-3 ml-2 pl-3 border-l border-denim-200">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-denim-100 text-denim-700 font-bold text-xs ring-1 ring-denim-200/50">
              JC
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-denim-950 leading-tight">James Curtis</p>
              <p className="text-xs text-denim-800/70 font-medium">Admin</p>
            </div>
            {/* Base UI DropdownMenu: Trigger renders its own button, wrap in DropdownMenu without asChild */}
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-denim-700 hover:bg-denim-50 transition-colors outline-none"
                aria-label="User menu"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl border-denim-200">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold text-denim-950">James Curtis</p>
                    <p className="text-xs text-muted-foreground">james.curtis@medlink.com</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-denim-100" />
                <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">
                  <User className="mr-2 h-4 w-4 text-denim-500" aria-hidden="true" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">
                  <Settings className="mr-2 h-4 w-4 text-denim-500" aria-hidden="true" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-denim-100" />
                <DropdownMenuItem className="text-rose-600 focus:text-rose-700 focus:bg-rose-50">
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}